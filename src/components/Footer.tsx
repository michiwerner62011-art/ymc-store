"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHOP } from "@/lib/shop-config";
import { InstagramIcon } from "./Icons";

const COLS = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "Alle Produkte" },
      { href: "/collections", label: "Collections" },
      { href: "/track", label: "Track Your Order" },
    ],
  },
  {
    title: "Hilfe",
    links: [
      { href: "/info/kontakt", label: "Contact" },
      { href: "/info/versand", label: "Shipping" },
      { href: "/info/rueckgabe", label: "Returns" },
      { href: "/about", label: "About Us" },
    ],
  },
  {
    title: "Rechtliches",
    links: [
      { href: "/info/impressum", label: "Impressum" },
      { href: "/info/datenschutz", label: "Privacy Policy" },
      { href: "/info/agb", label: "Terms & Conditions" },
      { href: "/info/widerruf", label: "Widerrufsbelehrung" },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="mt-24 bg-ink text-white">
      <div aria-hidden className="cloud-band -scale-y-100" />
      <div className="wrap pb-10 pt-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="display text-[clamp(3rem,9vw,5.5rem)]">YMC</p>
            <p className="mt-3 max-w-[30ch] text-white/70">Young Money Chaser. Streetwear für alle, die ihren eigenen Weg gehen.</p>
            {SHOP.instagramUrl ? (
              <a
                href={SHOP.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold hover:text-sky"
              >
                <InstagramIcon /> Instagram
              </a>
            ) : (
              <p className="mt-6 inline-flex min-h-11 items-center gap-2 text-white/50" title="NEXT_PUBLIC_INSTAGRAM_URL in .env.local setzen">
                <InstagramIcon /> Instagram folgt
              </p>
            )}
          </div>
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="mb-3 text-sm font-semibold text-white/50">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-11 items-center hover:text-sky">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm text-white/50 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} YMC – Young Money Chaser</p>
          <p>BMW ist eine Marke der BMW AG. YMC steht in keiner Verbindung zur BMW AG.</p>
        </div>
      </div>
    </footer>
  );
}
