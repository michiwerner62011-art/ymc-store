import Image from "next/image";
import Link from "next/link";
import { listProducts } from "@/lib/products";
import { formatPrice } from "@/lib/shop-config";

export default async function ProductsAdmin() {
  const products = await listProducts({ includeInactive: true });
  return (
    <>
      <div className="flex items-end justify-between gap-4">
        <h1 className="display-sm text-3xl">Produkte</h1>
        <Link href="/admin/products/new" className="btn btn-primary min-h-11">Neues Produkt</Link>
      </div>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {products.map((p) => (
          <li key={p.id} className="flex gap-4 rounded-md bg-paper p-4">
            <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-sm bg-overcast">
              {p.colorways[0]?.images[0] && <Image src={p.colorways[0].images[0].src} alt="" fill sizes="88px" className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/products/${p.id}`} className="font-semibold hover:text-cobalt">{p.name}</Link>
              <p className="text-sm text-slate">{formatPrice(p.priceCents)} · {p.colorways.length} Colorways · {p.sizes.join(", ")}</p>
              {!p.active && <p className="mt-1 text-sm font-semibold text-danger">Nicht sichtbar im Shop</p>}
              {p.pendingInfo.length > 0 && (
                <p className="mt-2 text-sm font-semibold text-danger">{p.pendingInfo.length} offene Angaben</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
