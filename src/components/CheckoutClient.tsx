"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { CheckIcon } from "./Icons";
import { SHOP, formatPrice, shippingPrice } from "@/lib/shop-config";

type Mode = "stripe-live" | "stripe-test" | "test-orders" | "unavailable";

const STEPS = ["Kontakt", "Adresse", "Versand", "Zahlung", "Prüfen"] as const;
const DRAFT_KEY = "ymc_checkout_draft";

type Form = {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  street: string;
  addressLine2: string;
  postalCode: string;
  city: string;
  country: string;
  shippingMethod: string;
  paymentMethod: string;
};

const EMPTY: Form = {
  email: "",
  phone: "",
  firstName: "",
  lastName: "",
  street: "",
  addressLine2: "",
  postalCode: "",
  city: "",
  country: "DE",
  shippingMethod: SHOP.shippingMethods[0].id,
  paymentMethod: SHOP.paymentMethods[0].id,
};

type Errors = Partial<Record<keyof Form | "terms", string>>;

function validateStep(step: number, f: Form): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Bitte gib eine gültige E-Mail-Adresse ein.";
  }
  if (step === 1) {
    if (!f.firstName.trim()) e.firstName = "Bitte gib deinen Vornamen ein.";
    if (!f.lastName.trim()) e.lastName = "Bitte gib deinen Nachnamen ein.";
    if (!f.street.trim()) e.street = "Bitte gib Straße und Hausnummer ein.";
    else if (!/\d/.test(f.street)) e.street = "Bitte ergänze die Hausnummer.";
    if (!/^[0-9A-Za-z \-]{3,10}$/.test(f.postalCode.trim())) e.postalCode = "Bitte gib eine gültige Postleitzahl ein.";
    else if (f.country === "DE" && !/^\d{5}$/.test(f.postalCode.trim())) e.postalCode = "Deutsche Postleitzahlen haben 5 Ziffern.";
    if (!f.city.trim()) e.city = "Bitte gib deinen Ort ein.";
  }
  return e;
}

export function CheckoutClient({ paymentMode }: { paymentMode: Mode }) {
  const params = useSearchParams();
  const { lines, ready, subtotalCents, clear } = useCart();
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [terms, setTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Entwurf (ohne Zahlungsdaten) für die Sitzung merken
  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      if (d) setF((x) => ({ ...x, ...d }));
    } catch {}
    const ship = params.get("ship");
    if (ship && SHOP.shippingMethods.some((m) => m.id === ship)) setF((x) => ({ ...x, shippingMethod: ship }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(f));
    } catch {}
  }, [f]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  if (!ready) return <div className="skeleton mt-10 h-96 w-full" />;
  if (lines.length === 0)
    return (
      <div className="py-16">
        <p className="mb-6 text-lg text-slate">Dein Warenkorb ist leer. Wähle zuerst ein Produkt aus.</p>
        <Link href="/shop" className="btn btn-primary">
          Zum Shop
        </Link>
      </div>
    );

  const shipping = shippingPrice(f.shippingMethod, subtotalCents);
  const total = subtotalCents + shipping;

  const next = () => {
    const e = validateStep(step, f);
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    const n = Math.min(step + 1, STEPS.length - 1);
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
  };

  const submit = async () => {
    if (!terms) {
      setErrors({ terms: "Bitte bestätige die AGB und die Widerrufsbelehrung." });
      document.getElementById("f-terms")?.focus();
      return;
    }
    for (let s = 0; s < 2; s++) {
      const e = validateStep(s, f);
      if (Object.keys(e).length) {
        setErrors(e);
        setStep(s);
        return;
      }
    }
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.productId, colorway: l.colorway, size: l.size, qty: l.qty })),
          contact: { email: f.email, phone: f.phone },
          address: {
            firstName: f.firstName,
            lastName: f.lastName,
            street: f.street,
            addressLine2: f.addressLine2,
            postalCode: f.postalCode,
            city: f.city,
            country: f.country,
          },
          shippingMethod: f.shippingMethod,
          paymentMethod: f.paymentMethod,
          acceptTerms: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setServerError(data.error || "Die Bestellung konnte nicht abgeschlossen werden. Bitte versuche es erneut.");
        setSubmitting(false);
        return;
      }
      if (String(data.url).startsWith("/checkout/success")) {
        clear();
        sessionStorage.removeItem(DRAFT_KEY);
      }
      window.location.href = data.url;
    } catch {
      setServerError("Keine Verbindung zum Server. Prüfe deine Internetverbindung und versuche es erneut.");
      setSubmitting(false);
    }
  };

  const country = SHOP.shippingCountries.find((c) => c.code === f.country)?.name ?? f.country;
  const shipM = SHOP.shippingMethods.find((m) => m.id === f.shippingMethod)!;
  const payM = SHOP.paymentMethods.find((m) => m.id === f.paymentMethod)!;

  return (
    <div className="mt-6 grid gap-10 lg:mt-10 lg:grid-cols-[1fr_400px] lg:gap-16">
      <div className="min-w-0">
        {params.get("canceled") && (
          <p role="status" className="mb-6 rounded-md bg-sky-soft px-4 py-3 text-sm font-semibold">
            Die Zahlung wurde abgebrochen. Dein Warenkorb ist unverändert, du kannst es erneut versuchen.
          </p>
        )}
        <PaymentBanner mode={paymentMode} />

        {/* Fortschritt: echte Abfolge → nummeriert */}
        <ol className="mb-8 flex gap-1.5" aria-label="Checkout-Schritte">
          {STEPS.map((s, i) => (
            <li key={s} className="flex-1">
              <button
                type="button"
                disabled={i > maxStep}
                onClick={() => setStep(i)}
                aria-current={i === step ? "step" : undefined}
                className="w-full text-left disabled:cursor-default"
              >
                <span className={`mb-2 block h-1 rounded-full ${i <= step ? "bg-ink" : "bg-line"}`} />
                <span className={`text-xs font-semibold sm:text-sm ${i === step ? "text-ink" : "text-slate"}`}>
                  <span className="hidden sm:inline">{i + 1}. </span>
                  {s}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <h2 ref={headingRef} tabIndex={-1} className="display-sm mb-6 scroll-mt-28 text-2xl outline-none">
          {["Deine Kontaktdaten", "Lieferadresse", "Versandart", "Zahlungsart", "Bestellung prüfen"][step]}
        </h2>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (step < STEPS.length - 1) next();
            else submit();
          }}
        >
          {step === 0 && (
            <div className="grid gap-5">
              <Field id="email" label="E-Mail-Adresse" error={errors.email} hint="Hierhin schicken wir die Bestellbestätigung. Du brauchst sie auch für Track Your Order.">
                <input id="f-email" type="email" autoComplete="email" inputMode="email" className="field" value={f.email} onChange={set("email")} aria-invalid={!!errors.email} required />
              </Field>
              <Field id="phone" label="Telefon (optional)" hint="Nur für Rückfragen zur Lieferung.">
                <input id="f-phone" type="tel" autoComplete="tel" className="field" value={f.phone} onChange={set("phone")} />
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="firstName" label="Vorname" error={errors.firstName}>
                <input id="f-firstName" autoComplete="given-name" className="field" value={f.firstName} onChange={set("firstName")} aria-invalid={!!errors.firstName} />
              </Field>
              <Field id="lastName" label="Nachname" error={errors.lastName}>
                <input id="f-lastName" autoComplete="family-name" className="field" value={f.lastName} onChange={set("lastName")} aria-invalid={!!errors.lastName} />
              </Field>
              <Field id="street" label="Straße und Hausnummer" error={errors.street} className="sm:col-span-2">
                <input id="f-street" autoComplete="address-line1" className="field" value={f.street} onChange={set("street")} aria-invalid={!!errors.street} />
              </Field>
              <Field id="addressLine2" label="Adresszusatz (optional)" className="sm:col-span-2">
                <input id="f-addressLine2" autoComplete="address-line2" className="field" value={f.addressLine2} onChange={set("addressLine2")} />
              </Field>
              <Field id="postalCode" label="Postleitzahl" error={errors.postalCode}>
                <input id="f-postalCode" autoComplete="postal-code" inputMode="numeric" className="field" value={f.postalCode} onChange={set("postalCode")} aria-invalid={!!errors.postalCode} />
              </Field>
              <Field id="city" label="Ort" error={errors.city}>
                <input id="f-city" autoComplete="address-level2" className="field" value={f.city} onChange={set("city")} aria-invalid={!!errors.city} />
              </Field>
              <Field id="country" label="Land" className="sm:col-span-2">
                <select id="f-country" autoComplete="country" className="field" value={f.country} onChange={set("country")}>
                  {SHOP.shippingCountries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}

          {step === 2 && (
            <fieldset className="grid gap-3">
              <legend className="sr-only">Versandart</legend>
              {SHOP.shippingMethods.map((m) => (
                <ChoiceCard key={m.id} name="shipping" checked={f.shippingMethod === m.id} onChange={() => setF((x) => ({ ...x, shippingMethod: m.id }))} title={m.label} detail={m.detail} aside={formatPrice(shippingPrice(m.id, subtotalCents))} />
              ))}
            </fieldset>
          )}

          {step === 3 && (
            <fieldset className="grid gap-3">
              <legend className="sr-only">Zahlungsart</legend>
              {SHOP.paymentMethods.map((m) => (
                <ChoiceCard key={m.id} name="payment" checked={f.paymentMethod === m.id} onChange={() => setF((x) => ({ ...x, paymentMethod: m.id }))} title={m.label} detail="Sichere Zahlung über Stripe. Deine Zahlungsdaten gibst du erst auf der Stripe-Seite ein." />
              ))}
              <p className="hint mt-2">YMC speichert keine Karten- oder Kontodaten.</p>
            </fieldset>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <ReviewBlock title="Kontakt" onEdit={() => setStep(0)}>
                {f.email}
                {f.phone && <>, {f.phone}</>}
              </ReviewBlock>
              <ReviewBlock title="Lieferadresse" onEdit={() => setStep(1)}>
                {f.firstName} {f.lastName}
                <br />
                {f.street}
                {f.addressLine2 && (
                  <>
                    <br />
                    {f.addressLine2}
                  </>
                )}
                <br />
                {f.postalCode} {f.city}, {country}
              </ReviewBlock>
              <ReviewBlock title="Versand" onEdit={() => setStep(2)}>
                {shipM.label}, {formatPrice(shipping)}
              </ReviewBlock>
              <ReviewBlock title="Zahlung" onEdit={() => setStep(3)}>
                {payM.label}
              </ReviewBlock>

              <div className="pt-2">
                <label htmlFor="f-terms" className="flex cursor-pointer items-start gap-3">
                  <input
                    id="f-terms"
                    type="checkbox"
                    checked={terms}
                    onChange={(e) => {
                      setTerms(e.target.checked);
                      setErrors((er) => ({ ...er, terms: undefined }));
                    }}
                    aria-invalid={!!errors.terms}
                    aria-describedby={errors.terms ? "err-terms" : undefined}
                    className="mt-1 h-5 w-5 shrink-0 accent-ink"
                  />
                  <span className="text-sm">
                    Ich habe die{" "}
                    <a href="/info/agb" target="_blank" className="link">
                      AGB
                    </a>{" "}
                    und die{" "}
                    <a href="/info/widerruf" target="_blank" className="link">
                      Widerrufsbelehrung
                    </a>{" "}
                    gelesen und akzeptiere sie. Informationen zum Datenschutz findest du in der{" "}
                    <a href="/info/datenschutz" target="_blank" className="link">
                      Datenschutzerklärung
                    </a>
                    .
                  </span>
                </label>
                {errors.terms && (
                  <p id="err-terms" role="alert" className="mt-2 text-sm font-semibold text-danger">
                    {errors.terms}
                  </p>
                )}
              </div>
            </div>
          )}

          {serverError && (
            <p role="alert" className="mt-6 rounded-md border-[1.5px] border-danger bg-white px-4 py-3 text-sm font-semibold text-danger">
              {serverError}
            </p>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button type="button" className="btn btn-secondary" onClick={() => setStep(step - 1)}>
                Zurück
              </button>
            ) : (
              <Link href="/cart" className="btn btn-secondary">
                Zum Warenkorb
              </Link>
            )}
            {step < STEPS.length - 1 ? (
              <button type="submit" className="btn btn-primary sm:min-w-56">
                Weiter zu {STEPS[step + 1]}
              </button>
            ) : (
              <button type="submit" className="btn btn-primary sm:min-w-64" disabled={submitting || paymentMode === "unavailable"} aria-busy={submitting}>
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" /> Wird verarbeitet
                  </>
                ) : paymentMode === "test-orders" ? (
                  `Testbestellung abschließen, ${formatPrice(total)}`
                ) : (
                  `Zahlungspflichtig bestellen, ${formatPrice(total)}`
                )}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Bestellübersicht */}
      <aside className="order-first h-fit lg:order-none lg:sticky lg:top-24">
        <details className="group rounded-md bg-paper lg:hidden">
          <summary className="flex min-h-14 list-none items-center justify-between px-5 font-semibold [&::-webkit-details-marker]:hidden">
            <span>Bestellübersicht ({lines.reduce((s, l) => s + l.qty, 0)})</span>
            <span className="tabular-nums">{formatPrice(total)}</span>
          </summary>
          <div className="px-5 pb-5">
            <Summary lines={lines} subtotal={subtotalCents} shipping={shipping} />
          </div>
        </details>
        <div className="hidden rounded-md bg-paper p-6 lg:block">
          <h2 className="display-sm mb-4 text-xl">Bestellübersicht</h2>
          <Summary lines={lines} subtotal={subtotalCents} shipping={shipping} />
        </div>
      </aside>
    </div>
  );
}

function Summary({ lines, subtotal, shipping }: { lines: ReturnType<typeof useCart>["lines"]; subtotal: number; shipping: number }) {
  return (
    <>
      <ul className="divide-y divide-line">
        {lines.map((l) => (
          <li key={`${l.productId}-${l.colorway}-${l.size}`} className="flex gap-3 py-3">
            <div className="relative h-[70px] w-[56px] shrink-0 overflow-hidden rounded-sm bg-overcast">
              {l.image && <Image src={l.image} alt="" fill sizes="56px" className="object-cover" />}
              <span className="absolute -right-0 -top-0 grid h-5 min-w-5 place-items-center rounded-bl-md bg-ink px-1 text-[11px] font-bold text-black">{l.qty}</span>
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold">{l.name}</p>
              <p className="text-slate">
                {l.colorwayName}, {l.size}
              </p>
            </div>
            <p className="text-sm font-semibold tabular-nums">{formatPrice(l.unitPriceCents * l.qty)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between">
          <dt>Zwischensumme</dt>
          <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Versand</dt>
          <dd className="tabular-nums">{formatPrice(shipping)}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
          <dt>Gesamt</dt>
          <dd className="tabular-nums">{formatPrice(subtotal + shipping)}</dd>
        </div>
      </dl>
      <p className="hint mt-1">{SHOP.taxNote.replace(", zzgl. Versand", "")}</p>
    </>
  );
}

function Field({ id, label, error, hint, className, children }: { id: string; label: string; error?: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={`f-${id}`} className="label">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-sm font-semibold text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="hint mt-1.5">{hint}</p>
      )}
    </div>
  );
}

function ChoiceCard({ name, checked, onChange, title, detail, aside }: { name: string; checked: boolean; onChange: () => void; title: string; detail?: string; aside?: string }) {
  return (
    <label className={`flex min-h-16 cursor-pointer items-center gap-4 rounded-md border-[1.5px] bg-white px-4 py-3 transition-colors ${checked ? "border-ink" : "border-line hover:border-slate"}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-5 w-5 shrink-0 accent-ink" />
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        {detail && <span className="block text-sm text-slate">{detail}</span>}
      </span>
      {aside && <span className="font-semibold tabular-nums">{aside}</span>}
    </label>
  );
}

function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-md border-[1.5px] border-line bg-white px-4 py-3.5">
      <div>
        <p className="text-sm font-semibold text-slate">{title}</p>
        <p className="mt-0.5">{children}</p>
      </div>
      <button type="button" onClick={onEdit} className="link min-h-11 shrink-0 px-1 text-sm font-semibold">
        Ändern
      </button>
    </div>
  );
}

function PaymentBanner({ mode }: { mode: Mode }) {
  if (mode === "stripe-live") return null;
  const text = {
    "stripe-test": "Stripe-Testmodus aktiv. Es werden keine echten Zahlungen ausgeführt. Testkarte: 4242 4242 4242 4242.",
    "test-orders": "Entwicklungsmodus: Stripe ist noch nicht verbunden. Bestellungen werden als unbezahlte Testbestellungen gespeichert.",
    unavailable: "Die Zahlung ist noch nicht eingerichtet. Bestellungen sind derzeit nicht möglich.",
  }[mode];
  return (
    <p role="note" className={`mb-6 flex items-start gap-2 rounded-md px-4 py-3 text-sm font-semibold ${mode === "unavailable" ? "bg-white text-danger ring-[1.5px] ring-danger" : "bg-sky-soft"}`}>
      {mode !== "unavailable" && <CheckIcon size={18} className="mt-0.5 shrink-0" />}
      {text}
    </p>
  );
}
