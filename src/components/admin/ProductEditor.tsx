"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Colorway, Product } from "@/lib/types";

type Draft = Omit<Product, "id" | "createdAt">;

const NEW: Draft = {
  slug: "",
  name: "",
  description: "",
  priceCents: 2500,
  sizes: ["S", "M", "L", "XL"],
  sizesConfirmed: false,
  details: ["Rückseite ohne Print"],
  printImage: null,
  pendingInfo: [],
  active: false,
  sort: 10,
  colorways: [{ key: "black", name: "Black", hex: "#17181B", active: true, images: [] }],
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function upload(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Upload fehlgeschlagen");
  return data.src;
}

export function ProductEditor({ product }: { product?: Product }) {
  const router = useRouter();
  const [d, setD] = useState<Draft>(() => {
    if (!product) return NEW;
    const { id: _i, createdAt: _c, ...rest } = product;
    return rest;
  });
  const [price, setPrice] = useState(((product?.priceCents ?? 2500) / 100).toFixed(2).replace(".", ","));
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const patch = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const patchCw = (i: number, p: Partial<Colorway>) => setD((x) => ({ ...x, colorways: x.colorways.map((c, j) => (j === i ? { ...c, ...p } : c)) }));

  const save = async () => {
    setMsg(null);
    const cents = Math.round(Number(price.replace(/\./g, "").replace(",", ".")) * 100);
    if (!Number.isFinite(cents) || cents < 0) return setMsg({ t: "Bitte gib einen gültigen Preis ein, z. B. 25,00.", ok: false });
    setBusy(true);
    const body = { ...d, priceCents: cents, slug: d.slug || slugify(d.name) };
    const res = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
      method: product ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg({ t: data.error ?? "Speichern fehlgeschlagen", ok: false });
    setMsg({ t: "Gespeichert", ok: true });
    if (!product) router.replace(`/admin/products/${data.product.id}`);
    router.refresh();
  };

  const remove = async () => {
    if (!product || !confirm(`„${product.name}“ endgültig löschen? Bestehende Bestellungen bleiben erhalten.`)) return;
    const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    if (res.ok) {
      router.replace("/admin/products");
      router.refresh();
    } else setMsg({ t: "Löschen fehlgeschlagen", ok: false });
  };

  return (
    <div className="max-w-4xl">
      <Link href="/admin/products" className="text-sm font-semibold text-slate hover:text-ink">
        Alle Produkte
      </Link>
      <h1 className="display-sm mt-2 text-3xl">{product ? product.name : "Neues Produkt"}</h1>

      {d.pendingInfo.length > 0 && (
        <div className="mt-5 rounded-md bg-white p-4 ring-[1.5px] ring-danger">
          <p className="font-semibold text-danger">Offene Angaben</p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {d.pendingInfo.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )}

      <section className="mt-6 grid gap-5 rounded-md bg-paper p-5 sm:grid-cols-2">
        <Text label="Name" value={d.name} onChange={(v) => patch({ name: v, slug: product ? d.slug : slugify(v) })} />
        <Text label="URL-Slug" value={d.slug} onChange={(v) => patch({ slug: slugify(v) })} hint={`/ymc-${d.slug || "…"}-<colorway>`} />
        <Text label="Preis (EUR)" value={price} onChange={setPrice} inputMode="decimal" />
        <Text label="Reihenfolge" value={String(d.sort)} onChange={(v) => patch({ sort: Number(v) || 0 })} inputMode="numeric" />
        <div className="sm:col-span-2">
          <label className="label" htmlFor="desc">Beschreibung</label>
          <textarea id="desc" className="field min-h-24" value={d.description} onChange={(e) => patch({ description: e.target.value })} />
        </div>
        <Text label="Größen (kommagetrennt)" value={d.sizes.join(", ")} onChange={(v) => patch({ sizes: v.split(",").map((s) => s.trim()).filter(Boolean) })} />
        <div className="flex flex-col justify-end gap-2">
          <Check label="Größen sind bestätigt" checked={d.sizesConfirmed} onChange={(v) => patch({ sizesConfirmed: v })} />
          <Check label="Im Shop sichtbar" checked={d.active} onChange={(v) => patch({ active: v })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="details">Details (eine Zeile pro Punkt)</label>
          <textarea id="details" className="field min-h-24" value={d.details.join("\n")} onChange={(e) => patch({ details: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="pending">Offene Angaben, nur intern (eine Zeile pro Punkt)</label>
          <textarea id="pending" className="field min-h-20" value={d.pendingInfo.join("\n")} onChange={(e) => patch({ pendingInfo: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })} />
        </div>
        <div className="sm:col-span-2">
          <p className="label">Originalprint als Referenzdatei (PNG mit transparentem Hintergrund)</p>
          <div className="flex items-center gap-4">
            {d.printImage && (
              <div className="relative h-16 w-28 rounded bg-ink">
                <Image src={d.printImage} alt="Frontprint" fill sizes="112px" className="object-contain p-1" />
              </div>
            )}
            <FileButton label={d.printImage ? "Print ersetzen" : "Print hochladen"} onFile={async (f) => patch({ printImage: await upload(f) })} onError={(t) => setMsg({ t, ok: false })} />
          </div>
        </div>
      </section>

      <h2 className="mt-8 font-semibold">Colorways</h2>
      <div className="mt-3 space-y-4">
        {d.colorways.map((c, i) => (
          <section key={i} className="rounded-md bg-paper p-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_140px_auto]">
              <Text label="Name" value={c.name} onChange={(v) => patchCw(i, { name: v, key: product ? c.key : slugify(v) })} />
              <Text label="Schlüssel" value={c.key} onChange={(v) => patchCw(i, { key: slugify(v) })} />
              <div>
                <label className="label" htmlFor={`hex-${i}`}>Farbe</label>
                <div className="flex gap-2">
                  <input id={`hex-${i}`} type="color" value={c.hex} onChange={(e) => patchCw(i, { hex: e.target.value })} className="h-[3.25rem] w-14 cursor-pointer rounded border-[1.5px] border-line bg-white" />
                  <input aria-label="Hex-Wert" className="field" value={c.hex} onChange={(e) => patchCw(i, { hex: e.target.value })} />
                </div>
              </div>
              <div className="flex flex-col justify-end gap-2">
                <Check label="Aktiv" checked={c.active} onChange={(v) => patchCw(i, { active: v })} />
                <button type="button" className="text-left text-sm font-semibold text-danger" onClick={() => setD((x) => ({ ...x, colorways: x.colorways.filter((_, j) => j !== i) }))}>
                  Colorway entfernen
                </button>
              </div>
            </div>

            <p className="label mt-5">Fotos (erstes Foto = Kartenbild)</p>
            <ul className="flex flex-wrap gap-3">
              {c.images.map((img, k) => (
                <li key={img.src + k} className="w-28">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-overcast">
                    <Image src={img.src} alt={img.alt} fill sizes="112px" className="object-cover" />
                  </div>
                  <input aria-label="Alt-Text" className="mt-1 w-full rounded border border-line bg-white px-1.5 py-1 text-xs" placeholder="Bildbeschreibung" value={img.alt} onChange={(e) => patchCw(i, { images: c.images.map((x, j) => (j === k ? { ...x, alt: e.target.value } : x)) })} />
                  <div className="mt-1 flex justify-between text-xs font-semibold">
                    <button type="button" disabled={k === 0} className="disabled:opacity-30" aria-label="Nach vorne" onClick={() => { const a = [...c.images]; [a[k - 1], a[k]] = [a[k], a[k - 1]]; patchCw(i, { images: a }); }}>◀</button>
                    <button type="button" className="text-danger" onClick={() => patchCw(i, { images: c.images.filter((_, j) => j !== k) })}>Entfernen</button>
                    <button type="button" disabled={k === c.images.length - 1} className="disabled:opacity-30" aria-label="Nach hinten" onClick={() => { const a = [...c.images]; [a[k + 1], a[k]] = [a[k], a[k + 1]]; patchCw(i, { images: a }); }}>▶</button>
                  </div>
                </li>
              ))}
              <li className="grid aspect-[4/5] w-28 place-items-center rounded-sm border-[1.5px] border-dashed border-line">
                <FileButton
                  label="Foto hinzufügen"
                  small
                  onFile={async (f) => {
                    const src = await upload(f);
                    setD((x) => ({ ...x, colorways: x.colorways.map((cc, j) => (j === i ? { ...cc, images: [...cc.images, { src, alt: `${x.name} in ${cc.name}` }] } : cc)) }));
                  }}
                  onError={(t) => setMsg({ t, ok: false })}
                />
              </li>
            </ul>
          </section>
        ))}
        <button type="button" className="btn btn-secondary min-h-11" onClick={() => setD((x) => ({ ...x, colorways: [...x.colorways, { key: "", name: "", hex: "#cccccc", active: true, images: [] }] }))}>
          Colorway hinzufügen
        </button>
      </div>

      <div className="sticky bottom-0 mt-8 flex flex-wrap items-center gap-4 border-t border-line bg-overcast py-4">
        <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>
          {busy ? "Wird gespeichert" : "Speichern"}
        </button>
        {product && (
          <Link href={`/ymc-${product.slug}-${slugify(product.colorways[0]?.name ?? "")}`} target="_blank" className="link text-sm font-semibold">
            Im Shop ansehen
          </Link>
        )}
        {msg && <p role="status" className={`text-sm font-semibold ${msg.ok ? "text-ok" : "text-danger"}`}>{msg.t}</p>}
        {product && (
          <button type="button" className="ml-auto text-sm font-semibold text-danger" onClick={remove}>
            Produkt löschen
          </button>
        )}
      </div>
    </div>
  );
}

function Text({ label, value, onChange, hint, inputMode }: { label: string; value: string; onChange: (v: string) => void; hint?: string; inputMode?: "decimal" | "numeric" }) {
  const id = `t-${label.replace(/\W/g, "")}`;
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} className="field" value={value} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="hint mt-1">{hint}</p>}
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
      <input type="checkbox" className="h-5 w-5 accent-ink" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function FileButton({ label, onFile, onError, small }: { label: string; onFile: (f: File) => Promise<void>; onError: (t: string) => void; small?: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className={`cursor-pointer text-center font-semibold ${small ? "px-2 text-xs" : "btn btn-secondary min-h-11"}`}>
      {busy ? "Lädt hoch" : label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          try {
            await onFile(f);
          } catch (err) {
            onError(err instanceof Error ? err.message : "Upload fehlgeschlagen");
          } finally {
            setBusy(false);
          }
        }}
      />
    </label>
  );
}
