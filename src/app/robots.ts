import type { MetadataRoute } from "next";
import { SHOP } from "@/lib/shop-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/checkout", "/cart"] }],
    sitemap: `${SHOP.siteUrl}/sitemap.xml`,
  };
}
