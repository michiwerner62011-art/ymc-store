"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { lineKey, useCart } from "./CartProvider";
import { CloseIcon } from "./Icons";
import { CartLines } from "./CartLines";
import { SHOP, formatPrice } from "@/lib/shop-config";

export function CartDrawer() {
  const { drawerOpen, closeDrawer, lines, subtotalCents, count, lastAddedKey } = useCart();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    closeDrawer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (drawerOpen) {
      lastFocus.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";
      setTimeout(() => panelRef.current?.focus(), 30);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") closeDrawer();
        if (e.key === "Tab" && panelRef.current) {
          const f = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select");
          if (!f.length) return;
          const first = f[0];
          const last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("keydown", onKey);
        document.body.style.overflow = "";
        lastFocus.current?.focus?.();
      };
    }
  }, [drawerOpen, closeDrawer]);

  const added = lines.find((l) => lineKey(l) === lastAddedKey);
  const cheapestShipping = Math.min(...SHOP.shippingMethods.map((m) => m.priceCents));

  return (
    <div className={`fixed inset-0 z-[60] ${drawerOpen ? "visible" : "invisible"}`} aria-hidden={!drawerOpen}>
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`}
        onClick={closeDrawer}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className={`absolute bottom-0 right-0 flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-paper outline-none transition-transform duration-[420ms] ease-[var(--ease-out-soft)] sm:top-0 sm:max-h-none sm:max-w-[440px] sm:rounded-none ${
          drawerOpen ? "translate-x-0 translate-y-0" : "max-sm:translate-y-full sm:translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="cart-title" className="display-sm text-xl">
            Warenkorb {count > 0 && <span className="text-slate">({count})</span>}
          </h2>
          <button type="button" onClick={closeDrawer} className="-mr-2 grid h-11 w-11 place-items-center" aria-label="Warenkorb schließen">
            <CloseIcon />
          </button>
        </div>

        {added && (
          <p role="status" className="flex items-center gap-2 bg-sky-soft px-5 py-3 text-sm font-semibold">
            <Image src={added.image} alt="" width={28} height={34} className="h-[34px] w-[28px] rounded-sm object-cover" />
            {added.name} in {added.colorwayName}, Größe {added.size} wurde hinzugefügt.
          </p>
        )}

        <div className="flex-1 overflow-y-auto px-5">
          {lines.length === 0 ? (
            <div className="py-16 text-center">
              <p className="mb-6 text-slate">Dein Warenkorb ist leer.</p>
              <Link href="/shop" className="btn btn-primary">
                Zum Shop
              </Link>
            </div>
          ) : (
            <CartLines compact />
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-line px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            <div className="mb-1 flex justify-between font-semibold">
              <span>Zwischensumme</span>
              <span>{formatPrice(subtotalCents)}</span>
            </div>
            <p className="hint mb-4">
              {SHOP.taxNote}. Versand ab {formatPrice(cheapestShipping)}, wird im Checkout berechnet.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/cart" className="btn btn-secondary px-3">
                Warenkorb
              </Link>
              <Link href="/checkout" className="btn btn-primary px-3">
                Zur Kasse
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function Toasts() {
  const { toasts } = useCart();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-full px-5 py-3 text-sm font-semibold shadow-lg [animation:toast-in_240ms_var(--ease-out-soft)] ${
            t.tone === "error" ? "bg-danger text-black" : "bg-ink text-black"
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}
