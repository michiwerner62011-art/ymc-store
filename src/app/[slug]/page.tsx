import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { listProducts, resolveProductPath } from "@/lib/products";
import { ProductView } from "@/components/ProductView";
import { ProductCard } from "@/components/ProductCard";
import { SHOP, availableFirst, formatPrice, isComingSoon } from "@/lib/shop-config";
import { productPath } from "@/lib/urls";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolveProductPath((await params).slug);
  if (!r) return { title: "Seite nicht gefunden" };
  const { product: p, colorKey } = r;
  const cw = p.colorways.find((c) => c.key === colorKey)!;
  const img = cw.images[0];
  const title = `YMC ${p.name} ${cw.name}`;
  return {
    title,
    description: `${title} für ${formatPrice(p.priceCents)}. ${p.description}`,
    alternates: { canonical: productPath(p.slug, cw.name) },
    openGraph: { type: "website", title: `${title} | YMC`, url: productPath(p.slug, cw.name), images: img ? [{ url: img.src, alt: img.alt }] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const r = await resolveProductPath((await params).slug);
  if (!r) notFound();
  const { product, colorKey } = r;
  const cw = product.colorways.find((c) => c.key === colorKey)!;
  const others = availableFirst((await listProducts()).flatMap((p) => p.colorways.map((c) => ({ p, c }))).filter((x) => !(x.p.id === product.id && x.c.key === colorKey)));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `YMC ${product.name} ${cw.name}`,
    description: product.description,
    brand: { "@type": "Brand", name: "YMC" },
    color: cw.name,
    image: cw.images.map((i) => `${SHOP.siteUrl}${i.src}`),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: (product.priceCents / 100).toFixed(2),
      highPrice: (product.priceCents / 100).toFixed(2),
      offerCount: product.sizes.length,
      availability: isComingSoon(cw.key) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      url: `${SHOP.siteUrl}${productPath(product.slug, cw.name)}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Brotkrumen" className="wrap pt-4 text-sm text-slate">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link href="/" className="hover:text-ink">Home</Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href="/shop" className="hover:text-ink">Shop</Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-ink">
            {product.name} {cw.name}
          </li>
        </ol>
      </nav>
      <ProductView product={product} initialColor={colorKey} />
      {others.length > 0 && (
        <section className="wrap mt-20">
          <h2 className="display-sm mb-6 text-2xl">Weitere Colorways</h2>
          <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {others.slice(0, 3).map(({ p, c }) => (
              <ProductCard key={`${p.id}-${c.key}`} product={p} colorway={c} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
