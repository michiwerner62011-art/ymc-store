import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getOrderBySession, getOrderByNumber, markPaid } from "@/lib/orders";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { formatPrice } from "@/lib/shop-config";
import { ClearCart } from "@/components/ClearCart";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bestellbestätigung", robots: { index: false } };

type SP = Promise<{ session_id?: string; order?: string; test?: string }>;

export default async function SuccessPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  let order: Order | null = null;
  let state: "paid" | "pending" | "test" | "unknown" = "unknown";

  if (sp.session_id && stripeConfigured()) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sp.session_id);
      order = await getOrderBySession(session.id);
      if (order && session.payment_status === "paid") {
        await markPaid(order.id); // idempotent; der Webhook bestätigt zusätzlich
        order = await getOrderBySession(session.id);
        state = "paid";
      } else if (order) {
        state = "pending";
      }
    } catch {
      state = "unknown";
    }
  } else if (sp.order && sp.test === "1") {
    const o = await getOrderByNumber(sp.order);
    // Nur Testbestellungen sind über die Nummer allein abrufbar
    if (o?.isTest) {
      order = o;
      state = "test";
    }
  }

  if (!order) {
    return (
      <div className="wrap max-w-2xl py-20">
        <h1 className="display text-4xl">Bestellung nicht gefunden</h1>
        <p className="mt-4 text-slate">
          Wir konnten diese Bestellung nicht zuordnen. Wenn du bezahlt hast, erhältst du eine Bestätigung per E-Mail von Stripe. Den Status
          kannst du jederzeit mit Bestellnummer und E-Mail-Adresse abrufen.
        </p>
        <Link href="/track" className="btn btn-primary mt-8">
          Track Your Order
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap max-w-3xl pb-10 pt-12 md:pt-20">
      {(state === "paid" || state === "test") && <ClearCart />}
      {state === "test" && (
        <p role="note" className="mb-6 rounded-md bg-white px-4 py-3 text-sm font-semibold text-danger ring-[1.5px] ring-danger">
          Testbestellung: Es wurde keine Zahlung ausgeführt. Diese Bestellung dient nur zum Testen des Shops.
        </p>
      )}
      <h1 className="display text-[clamp(2.4rem,7vw,4.6rem)]">{state === "pending" ? "Zahlung wird geprüft" : "Danke für deine Bestellung."}</h1>
      <p className="mt-5 max-w-[56ch] text-lg text-[#1d2125]">
        {state === "pending"
          ? "Deine Zahlung ist noch nicht bestätigt. Sobald sie eingegangen ist, beginnen wir mit der Bearbeitung. Den Stand siehst du jederzeit unter Track Your Order."
          : `Wir haben deine Bestellung erhalten. Die Bestätigung geht an ${order.email}.`}
      </p>

      <div className="mt-10 rounded-md bg-paper p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
          <div>
            <p className="text-sm text-slate">Bestellnummer</p>
            <p className="text-2xl font-bold tracking-wide">{order.number}</p>
          </div>
          <p className="text-sm text-slate">Bewahre die Nummer für Track Your Order auf.</p>
        </div>
        <ul className="divide-y divide-line">
          {order.items.map((i) => (
            <li key={`${i.productId}-${i.colorway}-${i.size}`} className="flex items-center gap-4 py-4">
              <div className="relative h-[80px] w-[64px] shrink-0 overflow-hidden rounded-sm bg-overcast">
                {i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}
              </div>
              <div className="flex-1">
                <p className="font-semibold">{i.name}</p>
                <p className="text-sm text-slate">
                  {i.colorwayName}, Größe {i.size}, Menge {i.qty}
                </p>
              </div>
              <p className="font-semibold tabular-nums">{formatPrice(i.unitPriceCents * i.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Zwischensumme</dt>
            <dd>{formatPrice(order.subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Versand</dt>
            <dd>{formatPrice(order.shippingCents)}</dd>
          </div>
          <div className="flex justify-between pt-2 text-base font-bold">
            <dt>Gesamt</dt>
            <dd>{formatPrice(order.totalCents)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href={`/track?order=${order.number}`} className="btn btn-primary">
          Track Your Order
        </Link>
        <Link href="/shop" className="btn btn-secondary">
          Weiter einkaufen
        </Link>
      </div>
    </div>
  );
}
