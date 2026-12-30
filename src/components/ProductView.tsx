"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { SHOP, formatPrice, isComingSoon, isHeldBack, saleStarted, soonLabel } from "@/lib/shop-config";
import { productPath } from "@/lib/urls";
import { useCart } from "./CartProvider";
import { MinusIcon, PlusIcon } from "./Icons";
import { ProductGallery } from "./ProductGallery";

export function ProductView({ product, initialColor }: { product: Product; initialColor: string }) {
  const router = useRouter();
  const { add, toast } = useCart();

  const initial = product.colorways.find((c) => c.key === initialColor) ?? product.colorways[0];
  const [colorKey, setColorKey] = useState(initial.key);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const sizeGroupRef = useRef<HTMLDivElement>(null);

  const cw = product.colorways.find((c) => c.key === colorKey) ?? product.colorways[0];
  const soon = isComingSoon(cw.key);

  // Offene Seite schaltet pünktlich zum Drop auf kaufbar um
  const [, refresh] = useState(0);
  useEffect(() => {
    if (saleStarted()) return;
    const wait = new Date(SHOP.saleStartsAt).getTime() - Date.now();
    if (wait > 2_000_000_000) return;
    const t = setTimeout(() => refresh((n) => n + 1), wait + 250);
    return () => clearTimeout(t);
  }, []);

  // Jede Colorway hat ihre eigene URL (StockX-Schema) – beim Wechsel ohne Neuladen aktualisieren
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.history.replaceState(null, "", productPath(product.slug, cw.name));
    document.title = `YMC ${product.name} ${cw.name} | YMC`;
  }, [cw.name, product.name, product.slug]);

  const validate = () => {
    if (soon) return false;
    if (!size) {
      setSizeError(true);
      sizeGroupRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      return false;
    }
    return true;
  };

  const line = () => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    colorway: cw.key,
    colorwayName: cw.name,
    size: size!,
    qty,
    unitPriceCents: product.priceCents,
    image: cw.images[0]?.src ?? "",
  });

  const onAdd = () => {
    if (!validate()) return;
    add(line());
  };
  const onBuyNow = () => {
    if (!validate()) return;
    add(line());
    toast("Weiter zur Kasse");
    router.push("/checkout");
  };

  return (
    <div className="wrap grid gap-8 pt-4 md:pt-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
      {/* Medien */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <ProductGallery images={cw.images} label={`${product.name} in ${cw.name}`} />
      </div>

      {/* Kaufbereich */}
      <div className="pb-8">
        <p className="text-sm font-semibold text-slate">YMC</p>
        <h1 className="display mt-1 text-[clamp(2.2rem,5vw,3.6rem)]">
          {product.name} <span className="block text-[0.55em] text-slate">{cw.name}</span>
        </h1>
        {soon && <p className="soon-badge mt-4">{soonLabel(cw.key)}</p>}
        <p className="mt-4 text-2xl font-semibold tabular-nums">{formatPrice(product.priceCents)}</p>
        <p className="hint">{SHOP.taxNote}</p>
        {product.description && <p className="mt-6 max-w-[52ch] text-ink/80">{product.description}</p>}

        <fieldset className="mt-8">
          <legend className="label">
            Colorway: <span className="font-normal">{cw.name}</span>
          </legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colorway">
            {product.colorways.map((c) => (
              <button
                key={c.key}
                type="button"
                role="radio"
                aria-checked={c.key === cw.key}
                onClick={() => { setColorKey(c.key); setSizeError(false); }}
                className="flex min-h-12 items-center gap-2.5 rounded-full border-[1.5px] border-line bg-white py-1.5 pl-1.5 pr-4 font-semibold [font-stretch:106%] hover:border-ink aria-checked:border-ink aria-checked:shadow-[inset_0_0_0_1px_#000]"
              >
                <span className="h-8 w-8 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)]" style={{ background: c.hex }} />
                {c.name}
                {isHeldBack(c.key) && <span className="text-xs font-semibold text-sky">Soon</span>}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-7">
          <legend className="label flex w-full items-baseline justify-between">
            <span>Größe {size && <span className="font-normal">{size}</span>}</span>
          </legend>
          <div
            ref={sizeGroupRef}
            className="grid grid-cols-4 gap-2 sm:grid-cols-5"
            role="radiogroup"
            aria-label="Größe"
            aria-invalid={sizeError}
            aria-describedby={sizeError ? "size-error" : "size-hint"}
          >
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={size === s}
                className="opt"
                onClick={() => {
                  setSize(s);
                  setSizeError(false);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          {sizeError && (
            <p id="size-error" role="alert" className="mt-2 text-sm font-semibold text-danger">
              Bitte wähle eine Größe.
            </p>
          )}
          <p id="size-hint" className="hint mt-2">
            {product.sizesConfirmed
              ? "Unsicher bei der Größe? Schreib uns vor der Bestellung."
              : "Die Maßtabelle wird gerade ergänzt. Fragen zur Passform beantworten wir gern vor deiner Bestellung."}
          </p>
        </fieldset>

        <div className="mt-7">
          <span className="label" id="qty-label">
            Menge
          </span>
          <div className="inline-flex items-center rounded-full border-[1.5px] border-line bg-white" role="group" aria-labelledby="qty-label">
            <button type="button" className="grid h-12 w-12 place-items-center disabled:opacity-30" aria-label="Menge verringern" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}>
              <MinusIcon size={18} />
            </button>
            <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              className="grid h-12 w-12 place-items-center disabled:opacity-30"
              aria-label="Menge erhöhen"
              disabled={qty >= SHOP.maxQtyPerLine}
              onClick={() => setQty((q) => q + 1)}
            >
              <PlusIcon size={18} />
            </button>
          </div>
        </div>

        {soon ? (
          <div className="mt-8">
            <button type="button" className="btn btn-primary w-full" disabled aria-disabled="true">
              {soonLabel(cw.key)}
            </button>
            <p className="hint mt-2">{isHeldBack(cw.key)
                ? `${cw.name} gibt es noch nicht zu kaufen.`
                : `${cw.name} kannst du ab dem 31.12. um 23:59 Uhr kaufen.`}</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
            <button type="button" className="btn btn-primary w-full" onClick={onAdd}>
              Add to Cart
            </button>
            <button type="button" className="btn btn-secondary w-full" onClick={onBuyNow}>
              Buy Now
            </button>
          </div>
        )}

        <div className="mt-10 divide-y divide-line border-y border-line">
          <details className="group py-1" open>
            <summary className="flex min-h-12 list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
              Details
              <PlusIcon size={18} className="transition-transform group-open:rotate-45" />
            </summary>
            <ul className="mb-4 list-disc space-y-1 pl-5 text-ink/80">
              {product.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </details>
          <details className="group py-1">
            <summary className="flex min-h-12 list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
              Versand und Rückgabe
              <PlusIcon size={18} className="transition-transform group-open:rotate-45" />
            </summary>
            <div className="mb-4 space-y-2 text-ink/80">
              <p>
                {SHOP.shippingMethods.map((m) => `${m.label}: ${formatPrice(m.priceCents)}`).join(". ")}.
              </p>
              <p>
                Alle Infos zu Rückgabe und Widerruf findest du auf der Seite{" "}
                <a href="/info/rueckgabe" className="link">
                  Returns
                </a>
                .
              </p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
