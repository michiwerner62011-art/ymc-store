import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About Us",
  description: "Was hinter YMC – Young Money Chaser steht.",
};

export default function AboutPage() {
  return (
    <>
      <div className="wrap pt-8 md:pt-12">
        <h1 className="display text-[clamp(2.6rem,9vw,7rem)]">About Us</h1>
      </div>
      <section className="wrap mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[3px]">
          <Image src="/images/hood-both.jpg" alt="Sky Blue und White Tee auf der Motorhaube eines schwarzen BMW" fill sizes="(min-width:768px) 45vw, 92vw" className="object-cover" priority />
        </div>
        <div className="self-center">
          <h2 className="display-sm text-[clamp(1.8rem,4vw,2.8rem)]">Young Money Chaser</h2>
          <div className="mt-6 max-w-[52ch] space-y-4 text-lg text-ink/80">
            <p>
              YMC ist aus dem Umfeld entstanden, das du auf unseren Bildern siehst: Hinterhöfe, Einfahrten, graue Wintertage. Kein Studio, keine
              Kulisse.
            </p>
            <p>
              Der Name steht für eine Haltung. Früh anfangen, dranbleiben, sich nichts schenken lassen. Wer jagt, wartet nicht darauf, dass
              etwas passiert.
            </p>
            <p>
              Das Cloud-Logo ist unser Zeichen dafür: Der Himmel ist nicht die Grenze, sondern das Ziel. Getragen auf der Brust, die Rückseite
              bleibt clean.
            </p>
          </div>
          <Link href="/shop" className="btn btn-primary mt-10">
            Zum Shop
          </Link>
        </div>
      </section>
    </>
  );
}
