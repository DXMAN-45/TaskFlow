
"use client";

import { useState } from "react";
import Script from "next/script";

export default function SubscriptionSettings({
  userName = "",
  userEmail = "",
  subscription = null,
}) {
  const [billingPeriod, setBillingPeriod] = useState("monthly");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const expiryDate = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd)
    : null;

  const hasValidExpiry =
    expiryDate && Number.isFinite(expiryDate.getTime());

  const isPro =
    subscription?.plan === "pro" &&
    subscription?.status === "active" &&
    hasValidExpiry &&
    expiryDate.getTime() > Date.now();

  const wasPro = subscription?.plan === "pro";
  const isExpired = wasPro && !isPro;

  const formattedExpiry = hasValidExpiry
    ? expiryDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const formattedBillingPeriod =
    subscription?.billingPeriod === "yearly" ? "Yearly" : "Monthly";

  async function handleUpgrade() {
    if (!scriptLoaded || !window.Razorpay) {
      setMessage("Payment system is still loading. Try again.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const orderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ billingPeriod }),
      });

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(
          orderData.error || "Unable to create payment order."
        );
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "TaskFlow",
        description: `TaskFlow Pro - ${billingPeriod}`,
        order_id: orderData.orderId,

        prefill: {
          name: userName,
          email: userEmail,
        },

        theme: {
          color: "#2563eb",
        },

        handler: async function (response) {
          try {
            setMessage("Verifying your payment...");

            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(response),
            });

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.error || "Payment verification failed."
              );
            }

            setMessage(
              "Payment successful! Your Pro subscription is active."
            );

            window.location.reload();
          } catch (error) {
            setMessage(
              error.message ||
                "Payment was received but verification needs attention."
            );
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", function (response) {
        setMessage(
          response.error?.description ||
            "Payment failed. Please try again."
        );
        setLoading(false);
      });

      checkout.open();
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
        onError={() =>
          setMessage("Unable to load the payment system.")
        }
      />

      <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">
              Subscription
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your TaskFlow plan.
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isPro
                ? "bg-blue-100 text-blue-700"
                : isExpired
                  ? "bg-red-100 text-red-700"
                  : "bg-slate-100 text-slate-600"
            }`}
          >
            {isPro ? "PRO ACTIVE" : isExpired ? "EXPIRED" : "FREE PLAN"}
          </span>
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-7">
        {isPro ? (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
            <h3 className="text-lg font-bold text-blue-950">
              You're on TaskFlow Pro
            </h3>

            <p className="mt-1 text-sm text-blue-800">
              You have access to unlimited owned workspaces
              and workspace members.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  BILLING PERIOD
                </p>
                <p className="mt-1 font-semibold text-blue-950">
                  {formattedBillingPeriod}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-blue-700">
                  EXPIRES ON
                </p>
                <p className="mt-1 font-semibold text-blue-950">
                  {formattedExpiry}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {isExpired
                ? "Your Pro subscription has expired"
                : "Upgrade to TaskFlow Pro"}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {isExpired
                ? "Renew your subscription to restore unlimited workspace limits. Your existing data remains safe."
                : "Choose a plan that gives your team more room to grow."}
            </p>

            {isExpired && formattedExpiry && (
              <p className="mt-2 text-xs text-slate-500">
                Previous expiry date: {formattedExpiry}
              </p>
            )}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setBillingPeriod("monthly")}
            className={`rounded-xl border p-4 text-left transition ${
              billingPeriod === "monthly"
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <p className="text-sm font-semibold text-slate-900">
              Monthly
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-950">
              ₹149
            </p>
            <p className="text-xs text-slate-500">per month</p>
          </button>

          <button
            type="button"
            onClick={() => setBillingPeriod("yearly")}
            className={`rounded-xl border p-4 text-left transition ${
              billingPeriod === "yearly"
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <p className="text-sm font-semibold text-slate-900">
              Yearly
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-950">
              ₹1,499
            </p>
            <p className="text-xs text-slate-500">
              per year · Save ₹289
            </p>
          </button>
        </div>

        <button
          type="button"
          onClick={handleUpgrade}
          disabled={loading || !scriptLoaded}
          className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Processing..."
            : isPro
              ? `Renew Pro · ${
                  billingPeriod === "monthly" ? "₹149" : "₹1,499"
                }`
              : `Upgrade to Pro · ${
                  billingPeriod === "monthly" ? "₹149" : "₹1,499"
                }`}
        </button>

        {message && (
          <p
            role="status"
            className="text-sm leading-6 text-slate-600"
          >
            {message}
          </p>
        )}

        <p className="text-xs leading-5 text-slate-500">
          One-time payment. No automatic renewal. Renew manually
          whenever you want.
        </p>
      </div>
    </section>
  );
}
