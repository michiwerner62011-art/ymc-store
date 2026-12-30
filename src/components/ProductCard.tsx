import Image from "next/image";
import Link from "next/link";
import type { Colorway, Product } from "@/lib/types";
import { formatPrice, isComingSoon, soonLabel } from "@/lib/shop-config";
import { productPath } from "@/lib/urls";

export function ProductCard({ product, colorway, priority = false }: { product: Product; colorway: Colorway; priority?: boolean }) {
  const href = productPath(product.slug, colorway.name);
  const [img, alt] = [colorway.images[0], colorway.images[1]];
  const soon = isComingSoon(colorway.key);
  return (
    <article className="group flex flex-col">
      <Link href={href} className="glow-hover relative block aspect-[4/5] overflow-hidden rounded-[3px] bg-paper" aria-label={`${product.name} in ${colorway.name} ansehen`}>
        {img && (
          <Image
            src={img.src}
            alt={img.alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
            className="object-cover transition-[opacity,transform] duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.02]"
          />
        )}
        {alt && (
          <Image
            src={alt.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
            className="hidden object-cover opacity-0 transition-opacity duration-500 [@media(hover:hover)]:block group-hover:opacity-100"
          />
        )}
        {soon && <span className="soon-badge absolute left-3 top-3 z-10">{soonLabel(colorway.key)}</span>}
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[1.05rem] font-semibold [font-stretch:110%]">
            <Link href={href} className="hover:text-cobalt">
              {product.name}
            </Link>
          </h3>
          <p className="shrink-0 font-semibold tabular-nums">{formatPrice(product.priceCents)}</p>
        </div>
        <p className="text-sm text-slate">
          {colorway.name}
          {soon && <span className="font-semibold text-sky"> · {soonLabel(colorway.key)}</span>}
        </p>

        <div className="mt-3 flex items-center gap-2" aria-label="Verfügbare Colorways">
          {product.colorways.map((c) => (
            <Link
              key={c.key}
              href={productPath(product.slug, c.name)}
              title={c.name}
              aria-label={`${product.name} in ${c.name}`}
              aria-current={c.key === colorway.key ? "true" : undefined}
              className="grid h-8 w-8 place-items-center rounded-full ring-ink transition-shadow aria-[current=true]:ring-[1.5px]"
            >
              <span className="h-5 w-5 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)]" style={{ background: c.hex }} />
            </Link>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate">
          <span className="sr-only">Größen: </span>
          {product.sizes.join("  ")}
        </p>
        <Link href={href} className="btn btn-secondary mt-4 min-h-11 w-full">
          {soon ? "Ansehen" : "Zum Produkt"}
        </Link>
      </div>
    </article>
  );
}
