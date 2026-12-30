import Image from "next/image";
import Link from "next/link";
import { listProducts } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { Sparkle } from "@/components/Sparkle";
import { Countdown } from "@/components/Countdown";
import { availableFirst, formatPrice, saleStarted, SHOP } from "@/lib/shop-config";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await listProducts();
  const tee = products.find((p) => p.slug === "cloud-logo-tee");
  const cards = availableFirst(products.flatMap((p) => p.colorways.map((c) => ({ p, c }))));

  return (
    <>
      <Countdown />
      {/* HERO – Mobil: Bild randlos, Text darüber. Desktop: Text links, Bild rechts, dahinter dasselbe Bild unscharf als Stimmung */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        <Image src="/images/hero-ymc.jpg" alt="" fill priority sizes="100vw" aria-hidden className="hidden scale-110 object-cover opacity-30 blur-2xl lg:block" />
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-black via-black/80 to-black/40 lg:block" />

        <div className="relative lg:mx-auto lg:grid lg:min-h-[calc(100svh-200px)] lg:max-w-[1440px] lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-10">
          <div className="relative aspect-[941/1671] max-h-[88svh] w-full lg:order-2 lg:col-span-5 lg:col-start-8 lg:aspect-auto lg:h-[min(calc(100svh-240px),900px)] lg:max-h-none">
            <Image
              src="/images/hero-ymc.jpg"
              alt="Zwei Models mit YMC Tees vor einem schwarzen BMW und einer beleuchteten Villa, am Himmel das YMC-Logo in Wolken"
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-top lg:rounded-[4px] lg:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_120px_-20px_rgba(76,141,255,0.45)]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/70 to-transparent lg:hidden" />
          </div>

          <div className="relative z-10 -mt-[34vw] px-5 pb-4 text-center sm:-mt-64 lg:order-1 lg:col-span-7 lg:mt-0 lg:px-0 lg:pb-0 lg:text-left">
            <Sparkle className="absolute left-[12%] top-0 lg:left-auto lg:right-[18%] lg:top-[-2rem]" size={22} />
            <Sparkle className="absolute right-[14%] top-[38%] lg:right-[6%]" size={14} delay={900} />
            <h1 id="hero-title" className="display logo-glow text-[17vw] lg:text-[clamp(4.5rem,8.2vw,9rem)]">
              {["Young", "Money", "Chaser."].map((w, i) => (
                <span key={w} className="block overflow-hidden px-[0.06em] pb-[0.06em]">
                  <span className="rise display-logo" style={{ animationDelay: `${150 + i * 110}ms` }}>
                    {w}
                  </span>
                </span>
              ))}
            </h1>
            <p className="mt-4 text-lg font-semibold text-ink/85 [font-stretch:110%] lg:mt-6 lg:text-xl">Built for those who chase more.</p>
            <Link href="/shop" className="btn btn-primary mt-7 w-full max-w-sm px-10 sm:w-auto">
              Shop now
            </Link>
          </div>
        </div>
      </section>

      {/* Laufband */}
      <div className="relative mt-10 overflow-hidden border-y border-line bg-paper py-3 lg:mt-0" aria-hidden>
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap font-[family-name:var(--font-graffiti)] text-2xl text-sky">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex items-center gap-10">
              {["Young Money Chaser", "Built for those who chase more", "Cloud Logo Tee", formatPrice(tee?.priceCents ?? SHOP.cloudTeePriceCents), "White", "Black & Sky Blue – Coming soon"].map((t) => (
                <span key={t + k} className="flex items-center gap-10">
                  {t} <Sparkle size={14} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* PRODUKTE */}
      <section aria-labelledby="featured-title" className="wrap pt-16 md:pt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
          <div>
            <h2 id="featured-title" className="display flex items-center gap-3 text-[clamp(2.4rem,6vw,4.4rem)]">
              Cloud Logo Tee <Sparkle size={20} />
            </h2>
            <p className="mt-3 text-slate">Ein Print, drei Colorways. {saleStarted() ? "White ist erhältlich." : "White droppt am 31.12. um 23:59 Uhr."} Black und Sky Blue kommen bald.</p>
          </div>
          <Link href="/shop" className="link font-semibold">
            Alle Produkte
          </Link>
        </div>
        <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ p, c }, i) => (
            <ProductCard key={`${p.id}-${c.key}`} product={p} colorway={c} priority={i < 2} />
          ))}
        </div>
      </section>

      {/* MARKE */}
      <section aria-labelledby="brand-title" className="grain relative mt-24 overflow-hidden border-y border-line bg-paper md:mt-32">
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-cobalt/20 blur-[120px]" />
        <div className="wrap relative grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] md:order-2">
            <Image src="/images/night-sky.jpg" alt="Das Sky Blue Tee wird nachts vor einer Hauswand hochgehalten" fill sizes="(min-width: 768px) 45vw, 92vw" className="object-cover" />
          </div>
          <div>
            <h2 id="brand-title" className="display text-[clamp(2.8rem,7vw,5.4rem)]">
              Wer jagt, wartet nicht.
            </h2>
            <div className="mt-8 max-w-[46ch] space-y-4 text-lg text-ink/75">
              <p>
                YMC steht für eine Generation, die früh anfängt. Die sich ihre Ziele selbst setzt und jeden Tag daran arbeitet, statt zu hoffen,
                dass sie von allein kommen.
              </p>
              <p>Young Money Chaser heißt nicht, dem Geld hinterherzulaufen. Es heißt, dem eigenen Anspruch hinterher zu sein.</p>
            </div>
            <Link href="/about" className="btn btn-secondary mt-10">
              Mehr über YMC
            </Link>
          </div>
        </div>
      </section>

      {/* LOOKBOOK */}
      <section aria-labelledby="lookbook-title" className="wrap pt-20 md:pt-28">
        <h2 id="lookbook-title" className="display mb-8 text-[clamp(2rem,4.4vw,3.2rem)]">
          Sky Blue & White
        </h2>
        <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {[
            { src: "/images/flat-sky.jpg", alt: "Nahaufnahme des Sky Blue Tees auf einer schwarzen Motorhaube" },
            { src: "/images/hood-both.jpg", alt: "Sky Blue und White Tee auf der Motorhaube eines schwarzen BMW" },
            { src: "/images/flat-white.jpg", alt: "Nahaufnahme des weißen Cloud Logo Tees auf einer schwarzen Motorhaube" },
          ].map((img) => (
            <div key={img.src} className="relative aspect-[3/4] w-[78vw] shrink-0 snap-start overflow-hidden rounded-[3px] bg-paper md:w-auto">
              <Image src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 31vw, 78vw" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Link href="/collections" className="btn btn-secondary">
            Zur Collection
          </Link>
        </div>
      </section>
    </>
  );
}
