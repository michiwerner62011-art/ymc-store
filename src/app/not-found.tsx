import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <p className="display text-[clamp(4rem,16vw,11rem)]">404</p>
      <p className="mt-4 max-w-[40ch] text-lg text-slate">Diese Seite gibt es nicht. Vielleicht wurde der Link geändert.</p>
      <Link href="/shop" className="btn btn-primary mt-8">
        Zum Shop
      </Link>
    </div>
  );
}
