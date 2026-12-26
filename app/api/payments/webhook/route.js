
import { NextResponse } from "next/server";
import crypto from "crypto";

import clientPromise from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function verifyWebhookSignature(body, signature, secret) {
  if (!signature || !secret) return false;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  const received = Buffer.from(signature, "hex");
  const expected = Buffer.from(expectedSignature, "hex");

  return (
    /^[a-f0-9]{64}$/i.test(signature) &&
    received.length === expected.length &&
    crypto.timingSafeEqual(received, expected)
  );
}



export async function POST(request) {
  let session;

  try {
    // 1. Read the original raw request body.
    const rawBody = await request.text();

    // 2. Verify the Razorpay webhook signature.
    const signature = request.headers.get(
      "x-razorpay-signature"
    );

    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!secret) {
      throw new Error("RAZORPAY_WEBHOOK_SECRET is missing.");
    }

    if (!verifyWebhookSignature(rawBody, signature, secret)) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 400 }
      );
    }

    // 3. Parse the verified event.
    let event;

    try {
      event = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid webhook payload" },
        { status: 400 }
      );
    }

    const eventType = event.event;
    const payment = event.payload?.payment?.entity;

    if (!payment?.id || !payment?.order_id) {
      return NextResponse.json(
        { error: "Missing payment information" },
        { status: 400 }
      );
    }

    // Ignore unrelated events.
    if (
      eventType !== "payment.captured" &&
      eventType !== "payment.failed"
    ) {
      return NextResponse.json({
        message: "Event ignored",
      });
    }

    // 4. Connect to MongoDB.
    const client = await clientPromise;
    const db = client.db("taskflow");

    const payments = db.collection("payments");
    const users = db.collection("users");

    // 5. Find the matching TaskFlow order.
    const paymentRecord = await payments.findOne({
      razorpayOrderId: payment.order_id,
    });

    if (!paymentRecord) {
      // Return an error so Razorpay can retry delivery.
      throw new Error("LOCAL_PAYMENT_ORDER_NOT_FOUND");
    }

    // 6. Handle failed payment attempts.
    // Keep the order in "created" status so the customer
    // can retry with another payment attempt.
    if (eventType === "payment.failed") {
      if (paymentRecord.status === "created") {
        await payments.updateOne(
          {
            _id: paymentRecord._id,
            status: "created",
          },
          {
            $set: {
              lastFailure: {
                razorpayPaymentId: payment.id,
                reason: payment.error_reason || null,
                description: payment.error_description || null,
                code: payment.error_code || null,
                updatedAt: new Date(),
              },
              updatedAt: new Date(),
            },
          }
        );
      }

      return NextResponse.json({
        message: "Failed payment event recorded",
      });
    }

    // 7. Validate captured payment details.
    if (
      payment.status !== "captured" ||
      payment.amount !== paymentRecord.amount ||
      payment.currency !== paymentRecord.currency
    ) {
      throw new Error("PAYMENT_DETAILS_MISMATCH");
    }

    const durationDays = {
      monthly: 30,
      yearly: 365,
    }[paymentRecord.billingPeriod];

    if (!durationDays) {
      throw new Error("INVALID_BILLING_PERIOD");
    }

    // 8. Start an atomic MongoDB transaction.
    session = client.startSession();

    let alreadyProcessed = false;

    await session.withTransaction(async () => {
      const existingPayment = await payments.findOne(
        { _id: paymentRecord._id },
        { session }
      );

      if (!existingPayment) {
        throw new Error("LOCAL_PAYMENT_ORDER_NOT_FOUND");
      }

      // Duplicate webhook delivery or frontend verification.
      if (existingPayment.status === "captured") {
        if (
          existingPayment.razorpayPaymentId === payment.id
        ) {
          alreadyProcessed = true;
          return;
        }

        throw new Error("PAYMENT_ALREADY_PROCESSED");
      }

      if (existingPayment.status !== "created") {
        throw new Error("PAYMENT_NOT_PROCESSABLE");
      }

      const user = await users.findOne(
        { _id: existingPayment.userId },
        { session }
      );

      if (!user) {
        throw new Error("USER_NOT_FOUND");
      }

      const now = new Date();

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

      // 9. Activate or extend the user's subscription.
      const userUpdate = await users.updateOne(
        { _id: existingPayment.userId },
        {
          $set: {
            subscription: {
              plan: "pro",
              status: "active",
              billingPeriod: existingPayment.billingPeriod,
              currentPeriodStart: startDate,
              currentPeriodEnd: expiryDate,
              provider: "razorpay",
              razorpayOrderId: payment.order_id,
              razorpayPaymentId: payment.id,
              updatedAt: now,
            },
          },
        },
        { session }
      );

      if (userUpdate.matchedCount !== 1) {
        throw new Error("SUBSCRIPTION_UPDATE_FAILED");
      }

      // 10. Mark the payment as captured.
      const paymentUpdate = await payments.updateOne(
        {
          _id: existingPayment._id,
          status: "created",
        },
        {
          $set: {
            razorpayPaymentId: payment.id,
            status: "captured",
            updatedAt: now,
          },
        },
        { session }
      );

      if (paymentUpdate.modifiedCount !== 1) {
        throw new Error("PAYMENT_UPDATE_FAILED");
      }
    });

    return NextResponse.json({
      message: alreadyProcessed
        ? "Payment already processed"
        : "Payment captured and subscription activated",
    });

  } catch (error) {
    console.error("Razorpay webhook error:", error);

    // A 500 response allows Razorpay to retry transient failures.
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );

  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
