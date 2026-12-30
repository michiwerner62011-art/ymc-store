import "server-only";
import { SHOP } from "./shop-config";
import { query, queryOne, now } from "./db";
import type { Product } from "./types";
import { productPath } from "./urls";

type Row = { id: number; slug: string; data: string; active: number; sort: number; created_at: string };

// Bereits gespeicherte Varianten können noch auf aus dem Shop entfernte Fotos zeigen.
const retiredPhotos = new Set([
  "/images/bmw-black-worn.jpg",
  "/images/hero-bmw-tall.jpg",
  "/images/hero-bmw-wide.jpg",
  "/images/model-sky-gate.jpg",
  "/images/model-sky-fence.jpg",
  "/images/night-black.jpg",
  "/images/night-duo.jpg",
  "/images/night-white.jpg",
]);

function toProduct(r: Row): Product {
  const d = JSON.parse(r.data);
  return {
    id: Number(r.id),
    slug: r.slug,
    active: !!Number(r.active),
    sort: Number(r.sort),
    createdAt: r.created_at,
    name: d.name,
    description: d.description ?? "",
    // Bestandsdaten auf den neuen Tee-Preis umstellen, spätere Admin-Preise respektieren.
    priceCents: r.slug === "cloud-logo-tee" && !d.priceRevision ? SHOP.cloudTeePriceCents : d.priceCents,
    sizes: d.sizes ?? [],
    sizesConfirmed: !!d.sizesConfirmed,
    details: d.details ?? [],
    colorways: ((d.colorways ?? []) as Product["colorways"]).map((color) => ({
      ...color,
      images: color.images.filter(({ src }) => !retiredPhotos.has(src.split(/[?#]/, 1)[0])),
    })),
    printImage: d.printImage ?? null,
    pendingInfo: d.pendingInfo ?? [],
  };
}

export async function listProducts({ includeInactive = false } = {}): Promise<Product[]> {
  const rows = await query<Row>(`SELECT * FROM products ${includeInactive ? "" : "WHERE active = 1"} ORDER BY sort ASC, id ASC`);
  return rows.map(toProduct).map((p) => (includeInactive ? p : { ...p, colorways: p.colorways.filter((c) => c.active) }));
}

export async function getProductBySlug(slug: string, { includeInactive = false } = {}): Promise<Product | null> {
  const r = await queryOne<Row>("SELECT * FROM products WHERE slug = $1", [slug]);
  if (!r) return null;
  const p = toProduct(r);
  if (!includeInactive) {
    if (!p.active) return null;
    p.colorways = p.colorways.filter((c) => c.active);
  }
  return p;
}

export async function getProductById(id: number): Promise<Product | null> {
  const r = await queryOne<Row>("SELECT * FROM products WHERE id = $1", [id]);
  return r ? toProduct(r) : null;
}

export type ProductInput = Omit<Product, "id" | "createdAt">;

export async function saveProduct(input: ProductInput, id?: number): Promise<Product> {
  const { slug, active, sort, ...fields } = input;
  const data = { ...fields, priceRevision: 1 };
  if (id) {
    await query("UPDATE products SET slug = $1, data = $2, active = $3, sort = $4 WHERE id = $5", [slug, JSON.stringify(data), active ? 1 : 0, sort, id]);
    return (await getProductById(id))!;
  }
  const r = await query<{ id: number }>("INSERT INTO products (slug, data, active, sort, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING id", [
    slug,
    JSON.stringify(data),
    active ? 1 : 0,
    sort,
    now(),
  ]);
  return (await getProductById(Number(r[0].id)))!;
}

export async function deleteProduct(id: number) {
  await query("DELETE FROM products WHERE id = $1", [id]);
}

/** Löst eine StockX-artige Varianten-URL (/ymc-<produkt>-<colorway>) auf. */
export async function resolveProductPath(slug: string): Promise<{ product: Product; colorKey: string } | null> {
  const path = `/${slug}`;
  for (const p of await listProducts()) {
    for (const c of p.colorways) {
      if (productPath(p.slug, c.name) === path) return { product: p, colorKey: c.key };
    }
  }
  return null;
}
