import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getOrderById, getOrderBySession, markPaid, markPaymentFailed } from "@/lib/orders";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Webhook nicht konfiguriert" }, { status: 503 });
  }
  const sig = req.headers.get("stripe-signature");
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, sig ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Ungültige Signatur" }, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const order =
    (session.id && await getOrderBySession(session.id)) ||
    (session.metadata?.orderId ? await getOrderById(Number(session.metadata.orderId)) : null);

  if (order) {
    switch (event.type) {
      case "checkout.session.completed":
        if (session.payment_status === "paid") await markPaid(order.id);
        break;
      case "checkout.session.async_payment_succeeded":
        await markPaid(order.id);
        break;
      case "checkout.session.async_payment_failed":
        await markPaymentFailed(order.id, "failed");
        break;
      case "checkout.session.expired":
        await markPaymentFailed(order.id, "expired");
        break;
    }
  }
  return NextResponse.json({ received: true });
}
