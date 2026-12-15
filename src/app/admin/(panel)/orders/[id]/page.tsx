import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvents, getOrderById } from "@/lib/orders";
import { SHOP, formatPrice } from "@/lib/shop-config";
import { STATUS_LABELS } from "@/lib/types";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const order = await getOrderById(Number((await params).id));
  if (!order) notFound();
  const events = await getEvents(order.id);
  const a = order.address;
  return (
    <>
      <Link href="/admin" className="text-sm font-semibold text-slate hover:text-ink">
        Alle Bestellungen
      </Link>
      <div className="mt-2 flex flex-wrap items-baseline gap-3">
        <h1 className="display-sm text-3xl">{order.number}</h1>
        {order.isDemo && <span className="rounded bg-paper px-2 py-0.5 text-xs font-semibold">Demo</span>}
        {order.isTest && <span className="rounded bg-paper px-2 py-0.5 text-xs font-semibold text-danger">Test, unbezahlt</span>}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-md bg-paper p-5">
            <h2 className="mb-3 font-semibold">Artikel</h2>
            <ul className="divide-y divide-line">
              {order.items.map((i, idx) => (
                <li key={idx} className="flex items-center gap-4 py-3">
                  <div className="relative h-16 w-12 overflow-hidden rounded-sm bg-overcast">{i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}</div>
                  <div className="flex-1 text-sm">
                    <p className="font-semibold">{i.name}</p>
                    <p className="text-slate">
                      {i.colorwayName}, Größe {i.size}, Menge {i.qty}
                    </p>
                  </div>
                  <p className="font-semibold tabular-nums">{formatPrice(i.qty * i.unitPriceCents)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt>Zwischensumme</dt><dd>{formatPrice(order.subtotalCents)}</dd></div>
              <div className="flex justify-between"><dt>Versand ({SHOP.shippingMethods.find((m) => m.id === order.shippingMethod)?.label})</dt><dd>{formatPrice(order.shippingCents)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Gesamt</dt><dd>{formatPrice(order.totalCents)}</dd></div>
            </dl>
          </section>
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-md bg-paper p-5 text-sm">
              <h2 className="mb-2 font-semibold">Lieferadresse</h2>
              <p>
                {a.firstName} {a.lastName}<br />{a.street}{a.addressLine2 && <><br />{a.addressLine2}</>}<br />{a.postalCode} {a.city}<br />{a.country}
              </p>
            </div>
            <div className="rounded-md bg-paper p-5 text-sm">
              <h2 className="mb-2 font-semibold">Kontakt und Zahlung</h2>
              <p>{order.email}{order.phone && <><br />{order.phone}</>}</p>
              <p className="mt-2">Zahlung: {order.paymentStatus} ({order.paymentMethod})</p>
              {order.stripeSessionId && <p className="mt-1 break-all text-slate">Stripe: {order.stripeSessionId}</p>}
            </div>
          </section>
          <section className="rounded-md bg-paper p-5">
            <h2 className="mb-3 font-semibold">Verlauf</h2>
            <ol className="space-y-2 text-sm">
              {events.map((e, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-40 shrink-0 text-slate">{new Date(e.createdAt).toLocaleString("de-DE")}</span>
                  <span className="font-semibold">{STATUS_LABELS[e.status]}</span>
                  {e.note && <span className="text-slate">{e.note}</span>}
                </li>
              ))}
            </ol>
          </section>
        </div>
        <OrderStatusForm order={order} />
      </div>
    </>
  );
}
