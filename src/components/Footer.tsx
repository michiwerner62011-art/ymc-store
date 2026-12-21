"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHOP } from "@/lib/shop-config";
import { InstagramIcon, TikTokIcon } from "./Icons";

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
      { href: "/info/datenschutz", label: "Datenschutz" },
      { href: "/info/agb", label: "Terms & Conditions" },
      { href: "/info/widerruf", label: "Widerrufsbelehrung" },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="grain relative mt-28 border-t border-line bg-black text-ink">
      <div className="wrap relative pb-10 pt-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="logo-glow"><span className="display-logo text-[clamp(3.4rem,9vw,6rem)]">YMC</span></p>
            <p className="mt-3 max-w-[30ch] text-ink/70">Young Money Chaser. Streetwear für alle, die ihren eigenen Weg gehen.</p>
            <ul className="mt-6 flex flex-wrap gap-x-6" aria-label="Social Media">
              {[
                { href: SHOP.instagramUrl, label: "Instagram", Icon: InstagramIcon },
                { href: SHOP.tiktokUrl, label: "TikTok", Icon: TikTokIcon },
              ]
                .filter((x) => x.href)
                .map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-sky">
                      <Icon /> {label}
                    </a>
                  </li>
                ))}
            </ul>
          </div>
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="mb-3 text-sm font-semibold text-ink/50">{c.title}</h2>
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
        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-sm text-ink/50 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} YMC – Young Money Chaser</p>
          <p>BMW ist eine Marke der BMW AG. YMC steht in keiner Verbindung zur BMW AG.</p>
        </div>
      </div>
    </footer>
  );
}
