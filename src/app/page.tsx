import Image from "next/image";
import Link from "next/link";
import { listProducts } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await listProducts();
  const cards = products.flatMap((p) => p.colorways.map((c) => ({ p, c })));

  return (
    <>
      {/* HERO – Logo steigt aus den Wolken, daneben das BMW-Shooting, unten ein Wolkenband als Übergang */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        <div className="wrap grid lg:min-h-[calc(100svh-72px)] lg:grid-cols-12 lg:gap-8">
          <div className="relative z-10 flex flex-col items-center pt-4 text-center lg:col-span-6 lg:items-start lg:justify-center lg:pb-28 lg:pt-6 lg:text-left">
            {/* Logo mit Wolken – Wolken liegen HINTER dem Schriftzug und verdecken ihn nie */}
            <div className="relative w-[78vw] max-w-[440px] lg:w-[min(36vw,480px)] lg:max-w-none">
              <Image src="/images/cloud-b.webp" alt="" width={1000} height={560} aria-hidden className="cloud cloud-drift -left-[18%] top-[2%] w-[78%] opacity-90" priority />
              <Image src="/images/cloud-c.webp" alt="" width={760} height={420} aria-hidden className="cloud cloud-drift-rev -right-[16%] top-[30%] w-[62%] opacity-80" />
              <div className="logo-in relative">
                <Image
                  src="/images/ymc-print.png"
                  alt="YMC – Young Money Chaser Logo"
                  width={739}
                  height={425}
                  priority
                  className="logo-float relative w-full drop-shadow-[0_18px_28px_rgba(31,95,224,0.18)]"
                />
              </div>
            </div>

            <h1 id="hero-title" className="display mt-6 text-[12.6vw] lg:mt-10 lg:text-[clamp(3.4rem,5.6vw,6.6rem)]">
              {["YOUNG", "MONEY", "CHASER."].map((w, i) => (
                <span key={w} className="block overflow-hidden pb-[0.04em]">
                  <span className="rise" style={{ animationDelay: `${380 + i * 110}ms` }}>
                    {w}
                  </span>
                </span>
              ))}
            </h1>
            <p className="mt-4 text-lg font-semibold [font-stretch:110%] lg:mt-5 lg:text-xl">Built for those who chase more.</p>
            <Link href="/shop" className="btn btn-primary mt-6 w-full max-w-sm px-10 sm:w-auto lg:mt-8">
              Shop now
            </Link>
          </div>

          <div className="relative -mx-5 mt-10 aspect-[880/996] md:-mx-10 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:mx-0 lg:-mr-10 lg:mt-0 lg:aspect-auto">
            <Image
              src="/images/hero-bmw-tall.jpg"
              alt="Zwei Models mit YMC Tees in Sky Blue und Black vor einem schwarzen BMW, auf der Motorhaube liegt das White Tee"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[50%_40%]"
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white to-transparent" />
          </div>
        </div>
        {/* Wolkenband: weicher Übergang vom Foto in den nächsten Abschnitt */}
        <div aria-hidden className="cloud-band relative z-10 -mt-28 md:-mt-40" />
      </section>

      {/* PRODUKTE */}
      <section aria-labelledby="featured-title" className="wrap pt-6 md:pt-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
          <div>
            <h2 id="featured-title" className="display text-[clamp(2.2rem,6vw,4rem)]">
              Cloud Logo Tee
            </h2>
            <p className="mt-3 text-slate">Ein Print, drei Colorways. Vorne das Wolken-Graffiti, hinten clean.</p>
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
      <div aria-hidden className="cloud-band relative z-10 mt-16 -scale-y-100 bg-ink md:mt-20" />
      <section aria-labelledby="brand-title" className="relative -mt-px bg-ink text-white">
        <div className="wrap grid items-center gap-10 py-10 md:grid-cols-2 md:gap-16 md:py-12">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] md:order-2">
            <Image
              src="/images/night-duo.jpg"
              alt="Zwei Personen halten nachts YMC Tees in White und Sky Blue vor einer alten Hauswand"
              fill
              sizes="(min-width: 768px) 45vw, 92vw"
              className="object-cover"
            />
          </div>
          <div className="relative">
            <h2 id="brand-title" className="display relative text-[clamp(2.6rem,7vw,5.2rem)]">
              Wer jagt, wartet nicht.
            </h2>
            <div className="mt-8 max-w-[46ch] space-y-4 text-lg text-white/80">
              <p>
                YMC steht für eine Generation, die früh anfängt. Die sich ihre Ziele selbst setzt und jeden Tag daran arbeitet,
                statt zu hoffen, dass sie von allein kommen.
              </p>
              <p>Young Money Chaser heißt nicht, dem Geld hinterherzulaufen. Es heißt, dem eigenen Anspruch hinterher zu sein.</p>
            </div>
            <Link href="/about" className="btn btn-light mt-10">
              Mehr über YMC
            </Link>
          </div>
        </div>
      </section>

      <div aria-hidden className="cloud-band -mt-px bg-ink" />

      {/* LOOKBOOK */}
      <section aria-labelledby="lookbook-title" className="wrap pt-10 md:pt-14">
        <h2 id="lookbook-title" className="display-sm mb-8 text-[clamp(1.6rem,3.4vw,2.4rem)]">
          Gesehen in Sky Blue
        </h2>
        <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {[
            { src: "/images/model-sky-gate.jpg", alt: "Model im Sky Blue Tee vor einem Eisentor, Herbstlaub auf dem Boden" },
            { src: "/images/hood-both.jpg", alt: "Sky Blue und White Tee auf der Motorhaube eines schwarzen BMW" },
            { src: "/images/model-sky-fence.jpg", alt: "Model im Sky Blue Tee vor einem Wellblechzaun" },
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
