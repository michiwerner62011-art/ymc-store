"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ORDER_STATUSES, STATUS_LABELS, type FulfilmentStatus, type OrderEvent } from "@/lib/types";
import { CheckIcon } from "./Icons";
import { formatPrice } from "@/lib/shop-config";

type Result = {
  number: string;
  status: FulfilmentStatus;
  paymentStatus: string;
  isTest: boolean;
  isDemo: boolean;
  createdAt: string;
  carrier: string | null;
  trackingNumber: string | null;
  city: string;
  items: { name: string; colorwayName: string; size: string; qty: number; image: string }[];
  totalCents: number;
  events: OrderEvent[];
};

const STEP_TEXT: Record<(typeof ORDER_STATUSES)[number], string> = {
  received: "Wir haben deine Bestellung erhalten.",
  processing: "Deine Bestellung wird gepackt.",
  shipped: "Das Paket wurde an den Versanddienstleister übergeben.",
  in_transit: "Dein Paket ist unterwegs.",
  out_for_delivery: "Dein Paket wird heute zugestellt.",
  delivered: "Dein Paket wurde zugestellt.",
};

// Tracking-Links der gängigen Versanddienstleister (die Nummer kommt aus dem Admin)
function carrierLink(carrier: string | null, nr: string | null): string | null {
  if (!carrier || !nr) return null;
  const n = encodeURIComponent(nr);
  const c = carrier.toLowerCase();
  if (c.includes("dhl")) return `https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?piececode=${n}`;
  if (c.includes("dpd")) return `https://tracking.dpd.de/status/de_DE/parcel/${n}`;
  if (c.includes("hermes")) return `https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation/#${n}`;
  if (c.includes("gls")) return `https://gls-group.com/DE/de/paketverfolgung?match=${n}`;
  if (c.includes("ups")) return `https://www.ups.com/track?tracknum=${n}`;
  return null;
}

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export function TrackClient() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("order") ?? "");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!orderNumber.trim() || !email.trim()) {
      setError("Bitte gib Bestellnummer und E-Mail-Adresse ein.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: orderNumber.trim().toUpperCase(), email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(data.error ?? "Die Abfrage ist fehlgeschlagen. Bitte versuche es erneut.");
      } else setResult(data);
    } catch {
      setError("Keine Verbindung zum Server. Bitte versuche es erneut.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 grid gap-12 lg:grid-cols-[400px_1fr] lg:gap-16">
      <form onSubmit={submit} noValidate className="h-fit space-y-5 rounded-md bg-paper p-6">
        <div>
          <label htmlFor="t-order" className="label">
            Bestellnummer
          </label>
          <input
            id="t-order"
            className="field uppercase"
            placeholder="YMC-XXXXXXXX"
            autoComplete="off"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="t-email" className="label">
            E-Mail-Adresse
          </label>
          <input id="t-email" type="email" inputMode="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary w-full" disabled={loading} aria-busy={loading}>
          {loading ? "Wird gesucht" : "Status anzeigen"}
        </button>
      </form>

      <div aria-live="polite">
        {result ? (
          <TrackResult r={result} />
        ) : (
          <div className="hidden h-full min-h-64 place-items-center rounded-md border-[1.5px] border-dashed border-line p-10 text-center text-slate lg:grid">
            Hier erscheint der Status deiner Bestellung.
          </div>
        )}
      </div>
    </div>
  );
}

function TrackResult({ r }: { r: Result }) {
  const currentIdx = ORDER_STATUSES.indexOf(r.status as (typeof ORDER_STATUSES)[number]);
  const eventFor = (s: string) => [...r.events].reverse().find((e) => e.status === s);
  const link = carrierLink(r.carrier, r.trackingNumber);

  return (
    <section aria-label={`Status der Bestellung ${r.number}`}>
      {(r.isDemo || r.isTest) && (
        <p role="note" className="mb-5 rounded-md bg-white px-4 py-3 text-sm font-semibold text-danger ring-[1.5px] ring-danger">
          {r.isDemo ? "Demo-Bestellung: Alle Daten sind Beispieldaten, es gibt keine echte Sendung." : "Testbestellung: Es wurde keine Zahlung ausgeführt."}
        </p>
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-sm text-slate">Bestellung</p>
          <p className="text-2xl font-bold tracking-wide">{r.number}</p>
        </div>
        <p className="text-sm text-slate">Bestellt am {fmtDate(r.createdAt)}</p>
      </div>

      {r.status === "pending_payment" && (
        <p className="mt-6 rounded-md bg-sky-soft px-4 py-3 font-semibold">Wir warten noch auf die Bestätigung deiner Zahlung.</p>
      )}
      {r.status === "canceled" && (
        <p className="mt-6 rounded-md bg-white px-4 py-3 font-semibold text-danger ring-[1.5px] ring-danger">
          Diese Bestellung wurde storniert. Bei Fragen melde dich bei uns.
        </p>
      )}

      {currentIdx >= 0 && (
        <>
          {/* Fortschrittsbalken: horizontale Übersicht */}
          <div className="mt-8 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={6} aria-valuenow={currentIdx + 1} aria-valuetext={STATUS_LABELS[r.status]}>
            <div className="h-full rounded-full bg-cobalt transition-[width] duration-700" style={{ width: `${((currentIdx + 1) / ORDER_STATUSES.length) * 100}%` }} />
          </div>
          <p className="display-sm mt-5 text-3xl">{STATUS_LABELS[r.status]}</p>
          <p className="mt-1 text-slate">{STEP_TEXT[r.status as (typeof ORDER_STATUSES)[number]]}</p>

          <ol className="mt-8 space-y-0">
            {ORDER_STATUSES.map((s, i) => {
              const done = i <= currentIdx;
              const ev = eventFor(s);
              return (
                <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < ORDER_STATUSES.length - 1 && <span className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${i < currentIdx ? "bg-ink" : "bg-line"}`} aria-hidden />}
                  <span
                    className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                      i === currentIdx ? "bg-cobalt text-black shadow-[0_0_18px_rgba(76,141,255,.6)]" : done ? "bg-ink text-black" : "border-2 border-line bg-overcast"
                    }`}
                  >
                    {done && <CheckIcon size={16} />}
                  </span>
                  <div className="pt-1">
                    <p className={`font-semibold ${done ? "" : "text-slate"}`}>{STATUS_LABELS[s]}</p>
                    {ev && <p className="text-sm text-slate">{fmtDate(ev.createdAt)}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-md bg-paper p-5">
          <p className="text-sm text-slate">Sendung</p>
          {r.trackingNumber ? (
            <>
              <p className="mt-1 font-semibold">
                {r.carrier}: {r.trackingNumber}
              </p>
              {link && (
                <a href={link} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block text-sm font-semibold">
                  Beim Versanddienstleister verfolgen
                </a>
              )}
            </>
          ) : (
            <p className="mt-1">Die Sendungsnummer erscheint hier, sobald das Paket verschickt wurde.</p>
          )}
        </div>
        <div className="rounded-md bg-paper p-5">
          <p className="text-sm text-slate">Lieferung nach</p>
          <p className="mt-1 font-semibold">{r.city}</p>
          <p className="mt-1 text-sm text-slate">Gesamt {formatPrice(r.totalCents)}</p>
        </div>
      </div>

      <ul className="mt-6 divide-y divide-line">
        {r.items.map((i, idx) => (
          <li key={idx} className="flex items-center gap-4 py-3">
            <div className="relative h-[64px] w-[52px] shrink-0 overflow-hidden rounded-sm bg-paper">
              {i.image && <Image src={i.image} alt="" fill sizes="52px" className="object-cover" />}
            </div>
            <p className="text-sm">
              <span className="font-semibold">{i.name}</span>
              <br />
              <span className="text-slate">
                {i.colorwayName}, {i.size}, Menge {i.qty}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
