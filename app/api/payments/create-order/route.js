
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import clientPromise from "@/lib/mongodb";
import razorpay from "@/lib/razorpay";
import { getCurrentUser } from "@/lib/auth";
import { ensureWorkspaceIndexes } from "@/lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PLANS = {
  monthly: {
    amount: 14900,
    durationDays: 30,
  },
  yearly: {
    amount: 149900,
    durationDays: 365,
  },
};

export async function POST(request) {
  try {
    // 1. Authenticate the user.
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!ObjectId.isValid(currentUser.id)) {
      return NextResponse.json(
        { error: "Invalid user ID" },
        { status: 400 }
      );
    }

    // 2. Validate the requested billing period.
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body" },
        { status: 400 }
      );
    }

    const billingPeriod = body?.billingPeriod;

    if (!Object.hasOwn(PLANS, billingPeriod)) {
      return NextResponse.json(
        { error: "Invalid billing period" },
        { status: 400 }
      );
    }

    const selectedPlan = PLANS[billingPeriod];

    // 3. Connect to MongoDB.
    const client = await clientPromise;
    const db = client.db("taskflow");

    await ensureWorkspaceIndexes(db);

    const userId = new ObjectId(currentUser.id);

    const user = await db.collection("users").findOne(
      { _id: userId },
      { projection: { email: 1, name: 1 } }
    );

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // 4. Create a Razorpay order.
    const receipt = `tf_${currentUser.id.slice(-12)}_${Date.now()}`;

    const order = await razorpay.orders.create({
      amount: selectedPlan.amount,
      currency: "INR",
      receipt,
      notes: {
        userId: currentUser.id,
        billingPeriod,
        product: "TaskFlow Pro",
      },
    });

    // 5. Save the pending payment record.
    await db.collection("payments").insertOne({
      userId,

      provider: "razorpay",

      razorpayOrderId: order.id,
      razorpayPaymentId: null,

      amount: selectedPlan.amount,
      currency: "INR",

      billingPeriod,

      status: "created",

      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // 6. Return safe order details.
    return NextResponse.json(
      {
        message: "Payment order created successfully",
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        billingPeriod,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create payment order error:", error);

    return NextResponse.json(
      { error: "Unable to create payment order" },
      { status: 500 }
    );
  }
}
