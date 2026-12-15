"use client";
import { useEffect } from "react";
import { useCart } from "./CartProvider";

export function ClearCart() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (ready) {
      clear();
      try {
        sessionStorage.removeItem("ymc_checkout_draft");
      } catch {}
    }
  }, [ready, clear]);
  return null;
}
