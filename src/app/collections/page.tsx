import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { listProducts } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/collections" },
  title: "Collections",
  description: "Die YMC Cloud Collection: Cloud Logo Tee in Sky Blue, White und Black.",
};

export default async function CollectionsPage() {
  const products = await listProducts();
  return (
    <>
      <div className="wrap pt-8 md:pt-12">
        <h1 className="display text-[clamp(2.6rem,9vw,7rem)]">Collections</h1>
      </div>

      <section aria-labelledby="cloud-title" className="mt-10">
        <div className="relative h-[62svh] min-h-[420px] overflow-hidden md:h-[78svh]">
          <Image src="/images/hood-both.jpg" alt="Sky Blue und White Tee auf der Motorhaube eines schwarzen BMW" fill priority sizes="100vw" className="object-cover object-[50%_40%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="wrap absolute inset-x-0 bottom-0 pb-10 text-ink">
            <h2 id="cloud-title" className="display text-[clamp(2.6rem,8vw,6rem)]">
              Cloud
            </h2>
            <p className="mt-3 max-w-[40ch] text-lg text-ink/85">Das YMC-Logo als Wolken-Graffiti. In Sky Blue, White und Black.</p>
          </div>
        </div>

        <div className="wrap mt-14 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.flatMap((p) => p.colorways.map((c) => <ProductCard key={`${p.id}-${c.key}`} product={p} colorway={c} />))}
        </div>

        <div className="wrap mt-20 grid gap-3 md:grid-cols-12 md:gap-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] md:col-span-5">
            <Image src="/images/night-sky.jpg" alt="Das Sky Blue Tee wird nachts vor einer Hauswand hochgehalten" fill sizes="(min-width:768px) 40vw, 92vw" className="object-cover" />
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] md:col-span-7 md:aspect-auto">
            <Image src="/images/flat-white.jpg" alt="Nahaufnahme des weißen Cloud Logo Tees auf einer schwarzen Motorhaube" fill sizes="(min-width:768px) 56vw, 92vw" className="object-cover" />
          </div>
        </div>
        <div className="wrap mt-10 flex justify-center">
          <Link href="/shop" className="btn btn-primary">
            Collection shoppen
          </Link>
        </div>
      </section>
    </>
  );
}
