"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { CartLine } from "@/lib/types";
import { isComingSoon, SHOP } from "@/lib/shop-config";

const STORAGE_KEY = "ymc_cart_v1";

type Toast = { id: number; text: string; tone: "ok" | "error" };

type CartCtx = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  subtotalCents: number;
  add: (line: CartLine) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  lastAddedKey: string | null;
  toast: (text: string, tone?: "ok" | "error") => void;
  toasts: Toast[];
};

const Ctx = createContext<CartCtx | null>(null);

export const lineKey = (l: Pick<CartLine, "productId" | "colorway" | "size">) => `${l.productId}:${l.colorway}:${l.size}`;

function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (l): l is CartLine =>
        l &&
        typeof l.productId === "number" &&
        typeof l.colorway === "string" &&
        typeof l.size === "string" &&
        typeof l.qty === "number" &&
        typeof l.unitPriceCents === "number" &&
        !isComingSoon(l.colorway),
    )
    .map((l) => ({
      ...l,
      unitPriceCents: l.slug === "cloud-logo-tee" && l.unitPriceCents === 2500 && !("priceRevision" in l)
        ? SHOP.cloudTeePriceCents : l.unitPriceCents,
      qty: Math.min(Math.max(1, Math.round(l.qty)), SHOP.maxQtyPerLine),
    }));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAddedKey, setLastAddedKey] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      setLines(sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")));
    } catch {
      /* Speicher nicht verfügbar – Warenkorb bleibt nur im Speicher */
    }
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        try {
          setLines(sanitize(JSON.parse(e.newValue || "[]")));
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines.map((line) => ({ ...line, priceRevision: 1 }))));
    } catch {}
  }, [lines, ready]);

  const toast = useCallback((text: string, tone: "ok" | "error" = "ok") => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const add = useCallback((line: CartLine) => {
    if (isComingSoon(line.colorway)) return;
    const key = lineKey(line);
    setLines((prev) => {
      const i = prev.findIndex((l) => lineKey(l) === key);
      if (i === -1) return [...prev, { ...line, qty: Math.min(line.qty, SHOP.maxQtyPerLine) }];
      const next = [...prev];
      next[i] = { ...next[i], ...line, qty: Math.min(next[i].qty + line.qty, SHOP.maxQtyPerLine) };
      return next;
    });
    setLastAddedKey(key);
    setDrawerOpen(true);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(Math.max(1, qty), SHOP.maxQtyPerLine) } : l)),
    );
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => lineKey(l) !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      ready,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotalCents: lines.reduce((s, l) => s + l.qty * l.unitPriceCents, 0),
      add,
      setQty,
      remove,
      clear,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      lastAddedKey,
      toast,
      toasts,
    }),
    [lines, ready, add, setQty, remove, clear, drawerOpen, lastAddedKey, toast, toasts],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart muss innerhalb von CartProvider verwendet werden");
  return c;
}
