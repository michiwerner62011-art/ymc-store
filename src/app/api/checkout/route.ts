import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/checkout-schema";
import { getProductById } from "@/lib/products";
import { createOrder, setStripeSession } from "@/lib/orders";
import { SHOP, isComingSoon, shippingPrice } from "@/lib/shop-config";
import { getStripe, stripeConfigured, testOrdersAllowed } from "@/lib/stripe";
import { clientIp, rateLimit } from "@/lib/server-utils";
import type { OrderItem } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit(`checkout:${await clientIp()}`, 20, 10 * 60_000)) {
    return NextResponse.json({ error: "Zu viele Versuche. Bitte warte ein paar Minuten." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Ungültige Anfrage" }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Bitte prüfe deine Angaben", fields: parsed.error.issues.map((i) => i.path.join(".")) },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // Preise und Varianten IMMER serverseitig aus der Datenbank – nie vom Client übernehmen.
  const items: OrderItem[] = [];
  for (const line of input.items) {
    const p = await getProductById(line.productId);
    const cw = p?.colorways.find((c) => c.key === line.colorway && c.active);
    if (!p || !p.active || !cw || isComingSoon(cw.key) || !p.sizes.includes(line.size)) {
      return NextResponse.json(
        { error: "Ein Artikel in deinem Warenkorb ist nicht mehr verfügbar. Bitte entferne ihn und versuche es erneut.", code: "invalid_item" },
        { status: 409 },
      );
    }
    items.push({
      productId: p.id,
      name: p.name,
      colorway: cw.key,
      colorwayName: cw.name,
      size: line.size,
      qty: line.qty,
      unitPriceCents: p.priceCents,
      image: cw.images[0]?.src ?? "",
    });
  }
  const subtotalCents = items.reduce((s, i) => s + i.unitPriceCents * i.qty, 0);
  const shippingCents = shippingPrice(input.shippingMethod, subtotalCents);
  const totalCents = subtotalCents + shippingCents;

  const useStripe = stripeConfigured();
  if (!useStripe && !testOrdersAllowed()) {
    return NextResponse.json(
      { error: "Die Zahlung ist noch nicht eingerichtet. Bitte versuche es später erneut.", code: "payment_not_configured" },
      { status: 503 },
    );
  }

  const order = await createOrder({
    email: input.contact.email,
    phone: input.contact.phone || null,
    paymentMethod: input.paymentMethod,
    shippingMethod: input.shippingMethod,
    items,
    address: { ...input.address, addressLine2: input.address.addressLine2 || undefined },
    subtotalCents,
    shippingCents,
    totalCents,
    isTest: !useStripe,
  });

  if (!useStripe) {
    // Entwicklungsmodus ohne Stripe: Bestellung wird als unbezahlte Testbestellung gespeichert.
    return NextResponse.json({ url: `/checkout/success?order=${order.number}&test=1` });
  }

  try {
    const pm = SHOP.paymentMethods.find((m) => m.id === input.paymentMethod)!;
    const shipping = SHOP.shippingMethods.find((m) => m.id === input.shippingMethod)!;
    const base = SHOP.siteUrl;
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      customer_email: input.contact.email,
      // Die gewählte Zahlungsart wird angeboten, die übrigen Shop-Zahlungsarten ausgeblendet.
      // Welche Methoden grundsätzlich verfügbar sind, steuerst du im Stripe-Dashboard.
      excluded_payment_method_types: SHOP.paymentMethods
        .filter((m) => m.id !== pm.id)
        .flatMap((m) => m.stripeTypes)
        .filter((t) => !(pm.stripeTypes as readonly string[]).includes(t)),
      locale: "de",
      client_reference_id: order.number,
      metadata: { orderId: String(order.id), orderNumber: order.number },
      line_items: items.map((i) => ({
        quantity: i.qty,
        price_data: {
          currency: "eur",
          unit_amount: i.unitPriceCents,
          product_data: {
            name: `${i.name} – ${i.colorwayName}`,
            description: `Größe ${i.size}`,
            images: i.image ? [`${base}${i.image}`] : undefined,
          },
        },
      })),
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: shipping.label,
            fixed_amount: { amount: shippingCents, currency: "eur" },
          },
        },
      ],
      success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/checkout?canceled=1`,
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
    });
    await setStripeSession(order.id, session.id);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("[checkout] Stripe-Fehler", e);
    const msg = e instanceof Error ? e.message : "";
    const hint = /payment method|payment_method/i.test(msg)
      ? "Diese Zahlungsart ist im Stripe-Konto noch nicht aktiviert. Bitte wähle eine andere."
      : "Die Zahlungsseite konnte nicht geöffnet werden. Bitte versuche es erneut.";
    return NextResponse.json({ error: hint }, { status: 502 });
  }
}
