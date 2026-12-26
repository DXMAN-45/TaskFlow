
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import crypto from "crypto";

import clientPromise from "@/lib/mongodb";
import razorpay from "@/lib/razorpay";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PLAN_DURATIONS = {
  monthly: 30,
  yearly: 365,
};

export async function POST(request) {
  let session;

  try {
    // 1. Authenticate the user.
    const currentUser = await getCurrentUser();

    if (!currentUser || !ObjectId.isValid(currentUser.id)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Read and validate payment details.
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body || {};

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      return NextResponse.json(
        { error: "Invalid payment verification details" },
        { status: 400 }
      );
    }

    // 3. Verify Razorpay's checkout signature.
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      throw new Error("Razorpay secret is not configured.");
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureBuffer = Buffer.from(
      razorpay_signature,
      "hex"
    );

    const expectedBuffer = Buffer.from(
      expectedSignature,
      "hex"
    );

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(
        signatureBuffer,
        expectedBuffer
      )
    ) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    // 4. Connect to MongoDB.
    const client = await clientPromise;
    const db = client.db("taskflow");

    const userId = new ObjectId(currentUser.id);

    const payments = db.collection("payments");
    const users = db.collection("users");

    // 5. Find the order belonging to this user.
    const paymentRecord = await payments.findOne({
      userId,
      razorpayOrderId: razorpay_order_id,
    });

    if (!paymentRecord) {
      return NextResponse.json(
        { error: "Payment order not found" },
        { status: 404 }
      );
    }

    // 6. Check the billing period before processing.
    const durationDays = PLAN_DURATIONS[
      paymentRecord.billingPeriod
    ];

    if (!durationDays) {
      return NextResponse.json(
        { error: "Invalid billing period" },
        { status: 400 }
      );
    }

    // 7. Verify payment directly with Razorpay.
    const razorpayPayment =
      await razorpay.payments.fetch(razorpay_payment_id);

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.status !== "captured" ||
      razorpayPayment.amount !== paymentRecord.amount ||
      razorpayPayment.currency !== paymentRecord.currency
    ) {
      return NextResponse.json(
        { error: "Payment is not successfully captured" },
        { status: 400 }
      );
    }

    // 8. Start an atomic database transaction.
    session = client.startSession();

    let result;

    await session.withTransaction(async () => {
      const existingPayment = await payments.findOne(
        { _id: paymentRecord._id },
        { session }
      );

      if (!existingPayment) {
        throw new Error("PAYMENT_RECORD_NOT_FOUND");
      }

      // Handle repeated verification safely.
      if (existingPayment.status === "captured") {
        if (
          existingPayment.razorpayPaymentId ===
          razorpay_payment_id
        ) {
          result = {
            alreadyVerified: true,
          };

          return;
        }

        throw new Error("PAYMENT_ALREADY_PROCESSED");
      }

      if (existingPayment.status !== "created") {
        throw new Error("PAYMENT_NOT_PROCESSABLE");
      }

      const now = new Date();

      // 9. Find the user inside the transaction.
      const user = await users.findOne(
        { _id: userId },
        { session }
      );

      if (!user) {
        throw new Error("USER_NOT_FOUND");
      }

      // 10. Extend an existing active subscription,
      // or start a new subscription from today.
      const currentExpiry = user.subscription?.currentPeriodEnd
        ? new Date(user.subscription.currentPeriodEnd)
        : null;

      const hasActiveSubscription =
        user.subscription?.plan === "pro" &&
        user.subscription?.status === "active" &&
        currentExpiry &&
        Number.isFinite(currentExpiry.getTime()) &&
        currentExpiry.getTime() > now.getTime();

      const startDate = hasActiveSubscription
        ? currentExpiry
        : now;

      const expiryDate = new Date(startDate);

      expiryDate.setDate(
        expiryDate.getDate() + durationDays
      );

      // 11. Activate or extend Pro.
      const userUpdate = await users.updateOne(
        { _id: userId },
        {
          $set: {
            subscription: {
              plan: "pro",
              status: "active",
              billingPeriod: paymentRecord.billingPeriod,
              currentPeriodStart: startDate,
              currentPeriodEnd: expiryDate,
              provider: "razorpay",
              razorpayOrderId: razorpay_order_id,
              razorpayPaymentId: razorpay_payment_id,
              updatedAt: now,
            },
          },
        },
        { session }
      );

      if (userUpdate.matchedCount !== 1) {
        throw new Error("SUBSCRIPTION_UPDATE_FAILED");
      }

      // 12. Mark payment as captured.
      const paymentUpdate = await payments.updateOne(
        {
          _id: paymentRecord._id,
          status: "created",
        },
        {
          $set: {
            razorpayPaymentId: razorpay_payment_id,
            status: "captured",
            updatedAt: now,
          },
        },
        { session }
      );

      if (paymentUpdate.modifiedCount !== 1) {
        throw new Error("PAYMENT_UPDATE_FAILED");
      }

      result = {
        alreadyVerified: false,
        billingPeriod: paymentRecord.billingPeriod,
        currentPeriodStart: startDate,
        currentPeriodEnd: expiryDate,
      };
    });

    // 13. Return the result after transaction commits.
    if (result?.alreadyVerified) {
      return NextResponse.json({
        message: "Payment already verified",
        status: "captured",
      });
    }

    return NextResponse.json({
      message: "Pro subscription activated successfully",
      status: "active",
      billingPeriod: result.billingPeriod,
      currentPeriodStart: result.currentPeriodStart,
      currentPeriodEnd: result.currentPeriodEnd,
    });

  } catch (error) {
    console.error("Payment verification error:", error);

    const knownErrors = {
      PAYMENT_RECORD_NOT_FOUND: {
        message: "Payment order not found",
        status: 404,
      },
      PAYMENT_ALREADY_PROCESSED: {
        message: "Payment has already been processed",
        status: 409,
      },
      PAYMENT_NOT_PROCESSABLE: {
        message: "Payment cannot be processed in its current state",
        status: 409,
      },
      USER_NOT_FOUND: {
        message: "User account not found",
        status: 404,
      },
    };

    const knownError = knownErrors[error.message];

    if (knownError) {
      return NextResponse.json(
        { error: knownError.message },
        { status: knownError.status }
      );
    }

    return NextResponse.json(
      { error: "Unable to verify payment. Please contact support if you were charged." },
      { status: 500 }
    );

  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
