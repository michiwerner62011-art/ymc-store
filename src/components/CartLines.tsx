"use client";

import Image from "next/image";
import Link from "next/link";
import { lineKey, useCart } from "./CartProvider";
import { MinusIcon, PlusIcon, TrashIcon } from "./Icons";
import { SHOP, formatPrice } from "@/lib/shop-config";
import { productPath } from "@/lib/urls";

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { lines, setQty, remove, toast } = useCart();
  return (
    <ul className="divide-y divide-line">
      {lines.map((l) => {
        const key = lineKey(l);
        return (
          <li key={key} className="flex gap-4 py-5">
            <Link
              href={productPath(l.slug, l.colorwayName)}
              className={`relative shrink-0 overflow-hidden rounded-md bg-overcast ${compact ? "h-[104px] w-[84px]" : "h-[150px] w-[120px]"}`}
            >
              {l.image && <Image src={l.image} alt={`${l.name} in ${l.colorwayName}`} fill sizes="120px" className="object-cover" />}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={productPath(l.slug, l.colorwayName)} className="font-semibold [font-stretch:108%] hover:text-cobalt">
                    {l.name}
                  </Link>
                  <p className="text-sm text-slate">
                    {l.colorwayName}, Größe {l.size}
                  </p>
                  <p className="text-sm text-slate">Einzelpreis {formatPrice(l.unitPriceCents)}</p>
                </div>
                <p className="shrink-0 font-semibold">{formatPrice(l.unitPriceCents * l.qty)}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-full border-[1.5px] border-line bg-white">
                  <button
                    type="button"
                    className="grid h-10 w-10 place-items-center disabled:opacity-30"
                    aria-label={`Menge von ${l.name} ${l.colorwayName} ${l.size} verringern`}
                    disabled={l.qty <= 1}
                    onClick={() => setQty(key, l.qty - 1)}
                  >
                    <MinusIcon size={18} />
                  </button>
                  <span className="w-7 text-center font-semibold tabular-nums" aria-live="polite" aria-label={`Menge ${l.qty}`}>
                    {l.qty}
                  </span>
                  <button
                    type="button"
                    className="grid h-10 w-10 place-items-center disabled:opacity-30"
                    aria-label={`Menge von ${l.name} ${l.colorwayName} ${l.size} erhöhen`}
                    disabled={l.qty >= SHOP.maxQtyPerLine}
                    onClick={() => setQty(key, l.qty + 1)}
                  >
                    <PlusIcon size={18} />
                  </button>
                </div>
                <button
                  type="button"
                  className="flex h-10 items-center gap-1.5 px-2 text-sm text-slate hover:text-danger"
                  onClick={() => {
                    remove(key);
                    toast("Artikel entfernt");
                  }}
                >
                  <TrashIcon size={18} /> Entfernen
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
