"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ORDER_STATUSES, STATUS_LABELS, type Order } from "@/lib/types";

const CARRIERS = ["DHL", "DPD", "Hermes", "GLS", "UPS", "Deutsche Post"];

export function OrderStatusForm({ order }: { order: Order }) {
  const router = useRouter();
  const [status, setStatus] = useState<string>(order.status);
  const [note, setNote] = useState("");
  const [carrier, setCarrier] = useState(order.carrier ?? "");
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const locked = order.paymentStatus !== "paid" && !order.isTest;

  return (
    <form
      className="h-fit space-y-4 rounded-md bg-paper p-5 lg:sticky lg:top-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMsg(null);
        const res = await fetch(`/api/admin/orders/${order.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: status === order.status ? undefined : status, note, carrier, trackingNumber: tracking }),
        });
        const data = await res.json().catch(() => ({}));
        setBusy(false);
        if (res.ok) {
          setMsg({ t: "Gespeichert", ok: true });
          setNote("");
          router.refresh();
        } else setMsg({ t: data.error ?? "Speichern fehlgeschlagen", ok: false });
      }}
    >
      <h2 className="font-semibold">Versandstatus</h2>
      {locked && <p className="text-sm font-semibold text-danger">Noch nicht bezahlt. Status erst nach Zahlungseingang ändern (Stornieren ist möglich).</p>}
      <div>
        <label htmlFor="st" className="label">Status</label>
        <select id="st" className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
          {order.status === "pending_payment" && <option value="pending_payment">{STATUS_LABELS.pending_payment}</option>}
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s} disabled={locked}>{STATUS_LABELS[s]}</option>
          ))}
          <option value="canceled">{STATUS_LABELS.canceled}</option>
        </select>
      </div>
      <div>
        <label htmlFor="nt" className="label">Notiz zum Statuswechsel (intern)</label>
        <input id="nt" className="field" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
      </div>
      <div>
        <label htmlFor="ca" className="label">Versanddienstleister</label>
        <input id="ca" className="field" list="carriers" value={carrier} onChange={(e) => setCarrier(e.target.value)} />
        <datalist id="carriers">{CARRIERS.map((c) => <option key={c} value={c} />)}</datalist>
      </div>
      <div>
        <label htmlFor="tn" className="label">Sendungsnummer</label>
        <input id="tn" className="field" value={tracking} onChange={(e) => setTracking(e.target.value)} />
        <p className="hint mt-1">Nur echte Sendungsnummern eintragen. Kunden sehen sie unter Track Your Order.</p>
      </div>
      {msg && <p role="status" className={`text-sm font-semibold ${msg.ok ? "text-ok" : "text-danger"}`}>{msg.t}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Wird gespeichert" : "Speichern"}</button>
    </form>
  );
}
