import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOP, formatPrice } from "@/lib/shop-config";

/**
 * Rechtstexte sind bewusst NICHT ausformuliert: Sie müssen von dir (bzw. einem Anwalt / Rechtstext-Generator
 * wie IT-Recht Kanzlei, Händlerbund, eRecht24) erstellt werden. Die Seiten zeigen bis dahin klar, was fehlt.
 */
type Page = { title: string; todo?: boolean; body: React.ReactNode };

const contact = SHOP.contactEmail ? (
  <a href={`mailto:${SHOP.contactEmail}`} className="link">
    {SHOP.contactEmail}
  </a>
) : (
  <span className="font-semibold">[Kontakt-E-Mail ergänzen]</span>
);

const PAGES: Record<string, Page> = {
  impressum: {
    title: "Impressum",
    todo: true,
    body: (
      <>
        <p>Angaben gemäß § 5 DDG. Folgende Angaben müssen hier ergänzt werden:</p>
        <ul>
          <li>Vollständiger Name bzw. Firma und Rechtsform</li>
          <li>Ladungsfähige Anschrift (kein Postfach)</li>
          <li>E-Mail-Adresse und eine weitere schnelle Kontaktmöglichkeit</li>
          <li>Umsatzsteuer-ID bzw. Hinweis auf Kleinunternehmerregelung, falls zutreffend</li>
          <li>Ggf. Handelsregister, Registergericht und Registernummer</li>
          <li>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</li>
        </ul>
      </>
    ),
  },
  datenschutz: {
    title: "Privacy Policy",
    todo: true,
    body: (
      <>
        <p>Die Datenschutzerklärung muss mindestens folgende Verarbeitungen dieses Shops abdecken:</p>
        <ul>
          <li>Hosting und Server-Logfiles</li>
          <li>Bestellabwicklung: Name, Adresse, E-Mail, optional Telefon</li>
          <li>Zahlungsabwicklung über Stripe (Stripe Payments Europe Ltd.), inkl. PayPal/Klarna falls aktiviert</li>
          <li>Weitergabe an den Versanddienstleister</li>
          <li>Lokale Speicherung des Warenkorbs im Browser (localStorage, technisch notwendig, keine Tracking-Cookies)</li>
          <li>Rechte der Betroffenen und verantwortliche Stelle</li>
        </ul>
      </>
    ),
  },
  agb: {
    title: "Terms & Conditions",
    todo: true,
    body: <p>Hier gehören deine Allgemeinen Geschäftsbedingungen hin (Vertragsschluss, Preise, Lieferung, Zahlung, Eigentumsvorbehalt, Gewährleistung).</p>,
  },
  widerruf: {
    title: "Widerrufsbelehrung",
    todo: true,
    body: <p>Hier gehören die gesetzliche Widerrufsbelehrung und das Muster-Widerrufsformular hin. Verbraucher haben beim Online-Kauf in der Regel ein 14-tägiges Widerrufsrecht.</p>,
  },
  versand: {
    title: "Shipping",
    body: (
      <>
        <p>Wir versenden aktuell nach {SHOP.shippingCountries.map((c) => c.name).join(", ")}.</p>
        <ul>
          {SHOP.shippingMethods.map((m) => (
            <li key={m.id}>
              {m.label}: {formatPrice(m.priceCents)}
            </li>
          ))}
        </ul>
        <p>Sobald dein Paket unterwegs ist, siehst du die Sendungsnummer unter Track Your Order.</p>
        <p className="font-semibold">[Lieferzeiten und Versanddienstleister ergänzen]</p>
      </>
    ),
  },
  rueckgabe: {
    title: "Returns",
    body: (
      <>
        <p>Du möchtest etwas zurückgeben? Schreib uns mit deiner Bestellnummer an {contact}.</p>
        <p>Deine Rechte im Detail findest du in der Widerrufsbelehrung.</p>
        <p className="font-semibold">[Rücksendeprozess und Rücksendekosten ergänzen]</p>
      </>
    ),
  },
  kontakt: {
    title: "Contact",
    body: (
      <>
        <p>Fragen zu Größen, Bestellungen oder Kooperationen? Schreib uns an {contact}.</p>
        <p>Halte bei Fragen zu einer Bestellung bitte deine Bestellnummer bereit.</p>
      </>
    ),
  },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = PAGES[(await params).slug];
  const slug = (await params).slug;
  return p ? { title: p.title, alternates: { canonical: `/info/${slug}` }, robots: p.todo ? { index: false } : undefined } : {};
}

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = PAGES[(await params).slug];
  if (!p) notFound();
  return (
    <div className="wrap max-w-3xl pt-8 md:pt-12">
      <h1 className="display text-[clamp(2.2rem,7vw,4.4rem)]">{p.title}</h1>
      {p.todo && (
        <p role="note" className="mt-6 rounded-md bg-white px-4 py-3 text-sm font-semibold text-danger ring-[1.5px] ring-danger">
          Dieser Rechtstext fehlt noch und muss vor dem Livegang ergänzt werden.
        </p>
      )}
      <div className="prose-ymc mt-8">{p.body}</div>
    </div>
  );
}
