import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutClient } from "@/components/CheckoutClient";
import { stripeConfigured, stripeMode, testOrdersAllowed } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  const mode = stripeConfigured() ? (stripeMode() === "live" ? "stripe-live" : "stripe-test") : testOrdersAllowed() ? "test-orders" : "unavailable";
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="display text-[clamp(2.4rem,7vw,5rem)]">Checkout</h1>
      <Suspense fallback={<div className="skeleton mt-10 h-96 w-full" />}>
        <CheckoutClient paymentMode={mode} />
      </Suspense>
    </div>
  );
}
