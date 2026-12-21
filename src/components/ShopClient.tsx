"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { availableFirst } from "@/lib/shop-config";
import { CloseIcon } from "./Icons";

const SORTS = [
  { id: "featured", label: "Empfohlen" },
  { id: "price-asc", label: "Preis aufsteigend" },
  { id: "price-desc", label: "Preis absteigend" },
  { id: "name", label: "Name A–Z" },
  { id: "new", label: "Neueste" },
] as const;

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];

export function ShopClient({ products }: { products: Product[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);

  const colors = params.get("colors")?.split(",").filter(Boolean) ?? [];
  const sizes = params.get("sizes")?.split(",").filter(Boolean) ?? [];
  const sort = (params.get("sort") ?? "featured") as (typeof SORTS)[number]["id"];
  const q = params.get("q")?.trim() ?? "";

  const allColors = useMemo(() => {
    const m = new Map<string, string>();
    products.forEach((p) => p.colorways.forEach((c) => m.set(c.name, c.hex)));
    return [...m.entries()].map(([name, hex]) => ({ name, hex }));
  }, [products]);
  const allSizes = useMemo(() => {
    const s = new Set<string>();
    products.forEach((p) => p.sizes.forEach((x) => s.add(x)));
    const rank = (x: string) => (SIZE_ORDER.indexOf(x) === -1 ? 99 : SIZE_ORDER.indexOf(x));
    return [...s].sort((a, b) => rank(a) - rank(b));
  }, [products]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const toggle = (key: "colors" | "sizes", list: string[], value: string) => {
    const set = new Set(list);
    if (set.has(value)) set.delete(value);
    else set.add(value);
    update({ [key]: [...set].join(",") || null });
  };

  const results = useMemo(() => {
    const needle = q.toLowerCase();
    let cards = availableFirst(products.flatMap((p) => p.colorways.map((c) => ({ p, c }))));
    if (colors.length) cards = cards.filter(({ c }) => colors.includes(c.name));
    if (sizes.length) cards = cards.filter(({ p }) => sizes.some((s) => p.sizes.includes(s)));
    if (needle)
      cards = cards.filter(({ p, c }) => `${p.name} ${c.name} ${p.description}`.toLowerCase().includes(needle));
    const sorted = [...cards];
    if (sort === "price-asc") sorted.sort((a, b) => a.p.priceCents - b.p.priceCents);
    if (sort === "price-desc") sorted.sort((a, b) => b.p.priceCents - a.p.priceCents);
    if (sort === "name") sorted.sort((a, b) => `${a.p.name} ${a.c.name}`.localeCompare(`${b.p.name} ${b.c.name}`, "de"));
    if (sort === "new") sorted.sort((a, b) => b.p.createdAt.localeCompare(a.p.createdAt));
    return sorted;
  }, [products, colors, sizes, sort, q]);

  const activeCount = colors.length + sizes.length;

  useEffect(() => {
    document.body.style.overflow = sheetOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  const filterControls = (
    <>
      <fieldset>
        <legend className="label">Colorway</legend>
        <div className="flex flex-wrap gap-2">
          {allColors.map((c) => (
            <button
              key={c.name}
              type="button"
              aria-pressed={colors.includes(c.name)}
              onClick={() => toggle("colors", colors, c.name)}
              className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line bg-white py-1 pl-1.5 pr-3.5 text-sm font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              <span className="h-7 w-7 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)]" style={{ background: c.hex }} />
              {c.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Größe</legend>
        <div className="flex flex-wrap gap-2">
          {allSizes.map((s) => (
            <button key={s} type="button" aria-pressed={sizes.includes(s)} onClick={() => toggle("sizes", sizes, s)} className="opt min-h-11 text-sm">
              {s}
            </button>
          ))}
        </div>
      </fieldset>
    </>
  );

  return (
    <div className="mt-8">
      {/* Desktop-Filterleiste */}
      <div className="hidden items-end justify-between gap-8 border-b border-line pb-6 md:flex">
        <div className="flex flex-wrap gap-10">{filterControls}</div>
        <SortSelect sort={sort} onChange={(v) => update({ sort: v === "featured" ? null : v })} />
      </div>

      {/* Mobile: Filter-Button + Sortierung */}
      <div className="flex gap-2 md:hidden">
        <button type="button" className="btn btn-secondary min-h-12 flex-1" onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
          Filter{activeCount > 0 && ` (${activeCount})`}
        </button>
        <SortSelect sort={sort} onChange={(v) => update({ sort: v === "featured" ? null : v })} compact />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
        <p className="text-sm text-slate">
          {results.length} {results.length === 1 ? "Artikel" : "Artikel"}
          {q && (
            <>
              {" "}
              für „{q}“
            </>
          )}
        </p>
        {(activeCount > 0 || q) && (
          <button type="button" className="link text-sm font-semibold" onClick={() => update({ colors: null, sizes: null, q: null })}>
            Filter zurücksetzen
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="py-20 text-center">
          <p className="mb-6 text-slate">Kein Artikel passt zu diesen Filtern. Entferne einen Filter, um mehr zu sehen.</p>
          <button type="button" className="btn btn-primary" onClick={() => update({ colors: null, sizes: null, q: null })}>
            Alle Artikel zeigen
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {results.map(({ p, c }, i) => (
            <ProductCard key={`${p.id}-${c.key}`} product={p} colorway={c} priority={i < 2} />
          ))}
        </div>
      )}

      {/* Mobile Bottom Sheet */}
      <div className={`fixed inset-0 z-[60] md:hidden ${sheetOpen ? "visible" : "invisible"}`}>
        <div className={`absolute inset-0 bg-black/40 transition-opacity ${sheetOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setSheetOpen(false)} />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter"
          className={`absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-paper px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-[400ms] ease-[var(--ease-out-soft)] ${
            sheetOpen ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
          <div className="mb-4 flex items-center justify-between">
            <h2 className="display-sm text-xl">Filter</h2>
            <button type="button" className="-mr-2 grid h-11 w-11 place-items-center" aria-label="Filter schließen" onClick={() => setSheetOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <div className="space-y-7">{filterControls}</div>
          <button type="button" className="btn btn-primary mt-8 w-full" onClick={() => setSheetOpen(false)}>
            {results.length} {results.length === 1 ? "Artikel" : "Artikel"} anzeigen
          </button>
        </div>
      </div>
    </div>
  );
}

function SortSelect({ sort, onChange, compact }: { sort: string; onChange: (v: string) => void; compact?: boolean }) {
  return (
    <label className={compact ? "flex-1" : "w-56"}>
      <span className={compact ? "sr-only" : "label"}>Sortieren</span>
      <select value={sort} onChange={(e) => onChange(e.target.value)} className="field min-h-12 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22><path d=%22M1 1l5 5 5-5%22 fill=%22none%22 stroke=%22black%22 stroke-width=%221.6%22/></svg>')] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat py-0 pr-10 font-semibold">
        {SORTS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
}
