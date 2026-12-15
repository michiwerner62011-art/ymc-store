import type { Metadata } from "next";
import { CartPageClient } from "@/components/CartPageClient";

export const metadata: Metadata = { title: "Warenkorb", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="display text-[clamp(2.4rem,7vw,5rem)]">Warenkorb</h1>
      <CartPageClient />
    </div>
  );
}
