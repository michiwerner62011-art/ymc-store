import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/products";
import { SHOP } from "@/lib/shop-config";
import { productPath } from "@/lib/urls";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SHOP.siteUrl;
  const pages = ["", "/shop", "/collections", "/about", "/track", "/info/versand", "/info/rueckgabe", "/info/kontakt"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...(await listProducts()).flatMap((p) =>
      p.colorways.map((c) => ({
        url: `${base}${productPath(p.slug, c.name)}`,
        changeFrequency: "weekly" as const,
        priority: 0.9,
        images: c.images.slice(0, 3).map((i) => `${base}${i.src}`),
      })),
    ),
  ];
}
