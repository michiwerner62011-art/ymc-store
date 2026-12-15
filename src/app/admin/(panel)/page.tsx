import Link from "next/link";
import { listOrders } from "@/lib/orders";
import { formatPrice } from "@/lib/shop-config";
import { STATUS_LABELS, type FulfilmentStatus } from "@/lib/types";

const PAY: Record<string, string> = { pending: "offen", paid: "bezahlt", failed: "fehlgeschlagen", expired: "abgelaufen", test_unpaid: "Test, unbezahlt" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const orders = await listOrders({ status: sp.status || undefined, q: sp.q?.trim() || undefined });
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display-sm text-3xl">Bestellungen</h1>
        <form className="flex flex-wrap gap-2" role="search">
          <label className="sr-only" htmlFor="q">
            Suche
          </label>
          <input id="q" name="q" defaultValue={sp.q} placeholder="Bestellnr. oder E-Mail" className="field min-h-11 w-56 py-2" />
          <label className="sr-only" htmlFor="status">
            Status
          </label>
          <select id="status" name="status" defaultValue={sp.status ?? ""} className="field min-h-11 w-48 py-2">
            <option value="">Alle Status</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <button className="btn btn-primary min-h-11 px-5">Filtern</button>
        </form>
      </div>

      {orders.length === 0 ? (
        <p className="mt-10 rounded-md bg-paper p-8 text-center text-slate">Noch keine Bestellungen{sp.q || sp.status ? " für diesen Filter" : ""}.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-md bg-paper">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-slate">
              <tr>
                <th className="px-4 py-3 font-semibold">Bestellung</th>
                <th className="px-4 py-3 font-semibold">Datum</th>
                <th className="px-4 py-3 font-semibold">Kunde</th>
                <th className="px-4 py-3 font-semibold">Zahlung</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Summe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-white">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-semibold hover:text-cobalt">
                      {o.number}
                    </Link>
                    {o.isDemo && <span className="ml-2 rounded bg-overcast px-1.5 py-0.5 text-xs">Demo</span>}
                    {o.isTest && !o.isDemo && <span className="ml-2 rounded bg-overcast px-1.5 py-0.5 text-xs">Test</span>}
                  </td>
                  <td className="px-4 py-3 text-slate">{new Date(o.createdAt).toLocaleString("de-DE")}</td>
                  <td className="px-4 py-3">
                    {o.address.firstName} {o.address.lastName}
                    <br />
                    <span className="text-slate">{o.email}</span>
                  </td>
                  <td className="px-4 py-3">{PAY[o.paymentStatus] ?? o.paymentStatus}</td>
                  <td className="px-4 py-3">{STATUS_LABELS[o.status as FulfilmentStatus]}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatPrice(o.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
