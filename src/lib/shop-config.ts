/**
 * Zentrale, nicht geheime Shop-Einstellungen.
 * Alles, was hier mit TODO markiert ist, sind vorläufige Werte, die du prüfen solltest.
 */
export const SHOP = {
  name: "YMC",
  fullName: "YMC – Young Money Chaser",
  currency: "EUR",
  cloudTeePriceCents: 2499,
  locale: "de-DE",
  // TODO: Preisangabe prüfen. Kleinunternehmer (§ 19 UStG) schreiben stattdessen
  // „Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.“
  taxNote: "inkl. MwSt., zzgl. Versand",
  maxQtyPerLine: 10,
  // TODO: Versandkosten und Laufzeiten mit deinem Versanddienstleister abstimmen.
  shippingMethods: [
    { id: "standard", label: "Standardversand", detail: "Lieferzeit wird ergänzt", priceCents: 490 },
    { id: "express", label: "Expressversand", detail: "Lieferzeit wird ergänzt", priceCents: 990 },
  ],
  /** Ab diesem Warenwert versandkostenfrei (null = deaktiviert) */
  freeShippingThresholdCents: null as number | null,
  // Zahlungsarten laufen über Stripe Checkout. Jede Methode muss im Stripe-Dashboard aktiviert sein.
  paymentMethods: [
    { id: "card", label: "Karte, Apple Pay, Google Pay", stripeTypes: ["card"] },
    { id: "paypal", label: "PayPal", stripeTypes: ["paypal"] },
  ],
  shippingCountries: [
    { code: "DE", name: "Deutschland" },
    { code: "AT", name: "Österreich" },
    { code: "CH", name: "Schweiz" },
  ],
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/ymc341clothing/",
  tiktokUrl: process.env.NEXT_PUBLIC_TIKTOK_URL || "https://www.tiktok.com/@ymcclothing",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  /** Colorways, die angezeigt, aber noch nicht verkauft werden (Schlüssel aus dem Admin, z. B. "sky"). */
  comingSoonColorways: ["sky", "black"] as string[],
  /** Release-Countdown auf der Startseite (deutsche Zeit, Winterzeit = +01:00). */
  releaseAt: "2026-12-31T23:59:00+01:00",
  /** Verkaufsstart: vorher ist nichts kaufbar. (Nur für Tests per Umgebungsvariable änderbar.) */
  saleStartsAt: process.env.NEXT_PUBLIC_SALE_STARTS_AT || "2026-12-31T23:59:00+01:00",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://youngmoneychaser.com").replace(/\/$/, ""),
} as const;

export type ShippingMethodId = (typeof SHOP.shippingMethods)[number]["id"];
export type PaymentMethodId = (typeof SHOP.paymentMethods)[number]["id"];

export function shippingPrice(methodId: string, subtotalCents: number): number {
  const m = SHOP.shippingMethods.find((x) => x.id === methodId) ?? SHOP.shippingMethods[0];
  if (SHOP.freeShippingThresholdCents !== null && subtotalCents >= SHOP.freeShippingThresholdCents && m.id === "standard") {
    return 0;
  }
  return m.priceCents;
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat(SHOP.locale, { style: "currency", currency: SHOP.currency }).format(cents / 100);
}

/** Hat der Verkauf (Drop) schon begonnen? */
export function saleStarted(): boolean {
  return Date.now() >= new Date(SHOP.saleStartsAt).getTime();
}

/** Bleibt auch nach dem Drop gesperrt (z. B. Black und Sky Blue). */
export function isHeldBack(colorwayKey: string): boolean {
  return SHOP.comingSoonColorways.includes(colorwayKey);
}

/** Aktuell nicht kaufbar: entweder zurückgehalten oder der Drop ist noch nicht gestartet. */
export function isComingSoon(colorwayKey: string): boolean {
  return isHeldBack(colorwayKey) || !saleStarted();
}

export function soonLabel(colorwayKey: string): string {
  return isHeldBack(colorwayKey) ? "Coming soon" : "Drop 31.12. · 23:59 Uhr";
}

/** Kaufbare Colorways zuerst, „Coming soon“ ans Ende. */
export function availableFirst<T extends { c: { key: string } }>(cards: T[]): T[] {
  return [...cards].sort((a, b) => Number(isHeldBack(a.c.key)) - Number(isHeldBack(b.c.key)));
}
