import { isComingSoon } from "@/lib/shop-config";
import { notFound, permanentRedirect } from "next/navigation";
import { getProductBySlug } from "@/lib/products";
import { productPath } from "@/lib/urls";

// Alte URLs (/product/<slug>?color=<key>) dauerhaft auf das neue Schema umleiten
export default async function LegacyProduct({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ color?: string }> }) {
  const p = await getProductBySlug((await params).slug);
  if (!p || !p.colorways.length) notFound();
  const color = (await searchParams).color;
  const cw = p.colorways.find((c) => c.key === color) ?? p.colorways.find((c) => !isComingSoon(c.key)) ?? p.colorways[0];
  permanentRedirect(productPath(p.slug, cw.name));
}
