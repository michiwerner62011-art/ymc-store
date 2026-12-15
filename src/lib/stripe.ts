import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function stripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function stripeMode(): "test" | "live" | "none" {
  const k = process.env.STRIPE_SECRET_KEY ?? "";
  if (k.startsWith("sk_test_") || k.startsWith("rk_test_")) return "test";
  if (k.startsWith("sk_live_") || k.startsWith("rk_live_")) return "live";
  return "none";
}

export function getStripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY ist nicht gesetzt");
  if (!client) client = new Stripe(process.env.STRIPE_SECRET_KEY, { appInfo: { name: "YMC Store" } });
  return client;
}

export function testOrdersAllowed(): boolean {
  return process.env.ALLOW_TEST_ORDERS === "true" && process.env.NODE_ENV !== "production";
}
