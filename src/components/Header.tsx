"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from "./Icons";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About Us" },
  { href: "/track", label: "Track Your Order" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, ready, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      setHidden(y > 240 && y > lastY.current + 4);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    if (!menuOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-[transform,background-color,box-shadow] duration-300 ${
          hidden && !menuOpen ? "-translate-y-full" : ""
        } ${scrolled ? "bg-overcast/92 backdrop-blur-md shadow-[0_1px_0_var(--color-line)]" : "bg-overcast"}`}
      >
        <div className="wrap flex h-16 items-center gap-4 md:h-[72px]">
          <button
            type="button"
            className="-ml-2 grid h-11 w-11 place-items-center lg:hidden"
            aria-label="Menü öffnen"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon />
          </button>

          <Link href="/" aria-label="YMC – Startseite" className="flex shrink-0 items-center max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2">
            <Image src="/images/ymc-print.png" alt="YMC" width={739} height={425} priority className="h-10 w-auto md:h-11" />
          </Link>

          <nav aria-label="Hauptnavigation" className="ml-8 hidden lg:block">
            <ul className="flex items-center gap-7 text-[0.94rem] font-semibold [font-stretch:108%]">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    className="relative py-2 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              className="grid h-11 w-11 place-items-center"
              aria-label="Suche öffnen"
              onClick={() => setSearchOpen((s) => !s)}
            >
              <SearchIcon />
            </button>
            <button
              type="button"
              className="relative -mr-2 grid h-11 w-11 place-items-center"
              aria-label={`Warenkorb öffnen, ${count} ${count === 1 ? "Artikel" : "Artikel"}`}
              onClick={openDrawer}
            >
              <BagIcon />
              {ready && count > 0 && (
                <span className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-cobalt px-1 text-[11px] font-bold leading-none text-black">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-overcast">
            <form
              role="search"
              className="wrap flex items-center gap-3 py-3"
              onSubmit={(e) => {
                e.preventDefault();
                const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
                router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
                setSearchOpen(false);
              }}
            >
              <label htmlFor="site-search" className="sr-only">
                Produkte suchen
              </label>
              <SearchIcon className="shrink-0 text-slate" />
              <input
                ref={searchRef}
                id="site-search"
                name="q"
                type="search"
                placeholder="Suche nach Produkt oder Farbe, z. B. „Sky Blue“"
                className="h-12 w-full bg-transparent text-lg outline-none placeholder:text-slate"
              />
              <button type="button" className="grid h-11 w-11 shrink-0 place-items-center" aria-label="Suche schließen" onClick={() => setSearchOpen(false)}>
                <CloseIcon />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Menü: eigene Vollbild-Navigation mit großen Touch-Flächen */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menü"
        className={`fixed inset-0 z-50 flex flex-col bg-black text-ink transition-[opacity,visibility] duration-300 lg:hidden ${
          menuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between">
          <span className="logo-glow"><span className="display-logo text-3xl">YMC</span></span>
          <button type="button" className="-mr-2 grid h-11 w-11 place-items-center" aria-label="Menü schließen" onClick={() => setMenuOpen(false)}>
            <CloseIcon />
          </button>
        </div>
        <nav aria-label="Mobile Navigation" className="wrap mt-6 flex-1">
          <ul className="space-y-1">
            {NAV.map((n, i) => (
              <li key={n.href} style={{ transitionDelay: menuOpen ? `${60 + i * 40}ms` : "0ms" }} className={`transition-[opacity,transform] duration-500 ${menuOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
                <Link
                  href={n.href}
                  className="display-sm flex min-h-14 items-center text-[2.1rem] aria-[current=page]:text-sky"
                  aria-current={isActive(n.href) ? "page" : undefined}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="wrap pb-10 text-sm text-ink/60">Young Money Chaser</div>
      </div>
    </>
  );
}
