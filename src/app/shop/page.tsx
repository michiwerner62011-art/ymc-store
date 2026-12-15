import type { Metadata } from "next";
import { Suspense } from "react";
import { listProducts } from "@/lib/products";
import { ShopClient } from "@/components/ShopClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shop",
  description: "Alle YMC Produkte – Cloud Logo Tee in Sky Blue, White und Black.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const products = await listProducts();
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="display text-[clamp(2.6rem,8vw,6rem)]">Shop</h1>
      <Suspense fallback={<div className="skeleton mt-10 h-96 w-full" />}>
        <ShopClient products={products} />
      </Suspense>
    </div>
  );
}
