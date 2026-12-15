"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { CartLines } from "./CartLines";
import { SHOP, formatPrice, shippingPrice } from "@/lib/shop-config";

export function CartPageClient() {
  const { lines, ready, subtotalCents } = useCart();
  const [method, setMethod] = useState<string>(SHOP.shippingMethods[0].id);

  if (!ready) return <div className="skeleton mt-10 h-64 w-full" />;
  if (lines.length === 0)
    return (
      <div className="py-20">
        <p className="mb-6 text-lg text-slate">Dein Warenkorb ist leer.</p>
        <Link href="/shop" className="btn btn-primary">
          Zum Shop
        </Link>
      </div>
    );

  const shipping = shippingPrice(method, subtotalCents);
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-16">
      <section aria-label="Artikel im Warenkorb" className="border-t border-line">
        <CartLines />
      </section>
      <aside className="h-fit rounded-md bg-paper p-6 lg:sticky lg:top-24">
        <h2 className="display-sm mb-5 text-xl">Übersicht</h2>
        <dl className="space-y-3">
          <div className="flex justify-between">
            <dt>Zwischensumme</dt>
            <dd className="font-semibold tabular-nums">{formatPrice(subtotalCents)}</dd>
          </div>
          <div>
            <dt className="mb-2">Versand</dt>
            <dd>
              <fieldset className="space-y-2">
                <legend className="sr-only">Versandart</legend>
                {SHOP.shippingMethods.map((m) => (
                  <label key={m.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border-[1.5px] border-line bg-white px-3 has-[:checked]:border-ink">
                    <input type="radio" name="ship" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-ink" />
                    <span className="flex-1 text-sm">{m.label}</span>
                    <span className="text-sm font-semibold tabular-nums">{formatPrice(shippingPrice(m.id, subtotalCents))}</span>
                  </label>
                ))}
              </fieldset>
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4 text-lg">
            <dt className="font-semibold">Gesamt</dt>
            <dd className="font-bold tabular-nums">{formatPrice(subtotalCents + shipping)}</dd>
          </div>
        </dl>
        <p className="hint mt-1">{SHOP.taxNote}</p>
        <Link href={`/checkout?ship=${method}`} className="btn btn-primary mt-6 w-full">
          Zur Kasse
        </Link>
        <Link href="/shop" className="mt-3 flex min-h-11 items-center justify-center text-sm font-semibold hover:text-cobalt">
          Weiter einkaufen
        </Link>
      </aside>
    </div>
  );
}
