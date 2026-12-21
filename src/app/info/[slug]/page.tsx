import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOP, formatPrice } from "@/lib/shop-config";
import { LEGAL, legalComplete } from "@/lib/legal";

/** Zeigt den Wert oder – solange er fehlt – einen gut sichtbaren Platzhalter. */
function F({ v, hint }: { v: string; hint: string }) {
  return v ? <>{v}</> : <span className="font-semibold text-danger">[{hint} ergänzen]</span>;
}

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
    todo: !legalComplete() || !SHOP.contactEmail,
    body: (
      <>
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          <F v={LEGAL.owner} hint="Namen der Inhaber bzw. Firma mit Rechtsform" />
          <br />
          <F v={LEGAL.street} hint="Straße und Hausnummer" />
          <br />
          <F v={LEGAL.city} hint="PLZ und Ort" />
          <br />
          {LEGAL.country}
        </p>
        <h2>Kontakt</h2>
        <p>
          E-Mail: {contact}
          <br />
          Telefon: <F v={LEGAL.phone} hint="Telefonnummer" />
        </p>
        <h2>Umsatzsteuer</h2>
        <p>
          {LEGAL.vatId
            ? `Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: ${LEGAL.vatId}`
            : LEGAL.smallBusiness
              ? "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung)."
              : <F v="" hint="USt-IdNr. oder Hinweis auf Kleinunternehmerregelung" />}
        </p>
        <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
        <p>
          <F v={LEGAL.contentResponsible} hint="Name und Anschrift" />
        </p>
        <h2>Verbraucherstreitbeilegung</h2>
        <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
        <h2>Marken</h2>
        <p>Auf dieser Website gezeigte Fahrzeuge sind Fotomotive. Es besteht keine Kooperation mit den jeweiligen Herstellern.</p>
      </>
    ),
  },
  datenschutz: {
    title: "Datenschutzerklärung",
    todo: !legalComplete() || !SHOP.contactEmail,
    body: (
      <>
        <p>Stand: {LEGAL.privacyDate}</p>
        <h2>1. Wer ist verantwortlich?</h2>
        <p>
          <F v={LEGAL.owner} hint="Namen der Inhaber bzw. Firma" />, <F v={LEGAL.street} hint="Straße" />, <F v={LEGAL.city} hint="PLZ und Ort" />.
          E-Mail: {contact}. Wir haben keinen Datenschutzbeauftragten, weil wir dazu nicht verpflichtet sind.
        </p>

        <h2>2. Besuch der Website und Hosting</h2>
        <p>
          Die Website wird bei Netlify, Inc. (USA) gehostet. Beim Aufruf verarbeitet der Server automatisch technische Daten wie IP-Adresse, Datum und
          Uhrzeit, aufgerufene Seite, Browser und Betriebssystem. Das ist nötig, um die Seite sicher und stabil auszuliefern (Art. 6 Abs. 1 lit. f DSGVO).
          Netlify ist nach dem EU-US Data Privacy Framework zertifiziert; zusätzlich gelten die EU-Standardvertragsklauseln. Ein Vertrag zur Auftragsverarbeitung
          ist Teil der Nutzungsbedingungen von Netlify.
        </p>
        <p>Schriften werden von unserem eigenen Server geladen. Es werden keine Google-Dienste, keine Analyse-Tools und keine Werbe-Tracker eingesetzt.</p>

        <h2>3. Warenkorb</h2>
        <p>
          Dein Warenkorb wird nur in deinem Browser gespeichert (localStorage), damit er beim nächsten Besuch noch da ist. Diese Speicherung ist technisch
          notwendig (§ 25 Abs. 2 Nr. 2 TDDDG) und wird nicht an uns übertragen, bis du bestellst. Du kannst sie jederzeit über die Browsereinstellungen löschen.
        </p>

        <h2>4. Bestellung</h2>
        <p>
          Wenn du bestellst, verarbeiten wir Name, Lieferadresse, E-Mail-Adresse, optional deine Telefonnummer sowie die bestellten Artikel. Diese Daten
          brauchen wir, um den Kaufvertrag zu erfüllen (Art. 6 Abs. 1 lit. b DSGVO). Sie werden in der Datenbank unseres Hosters Netlify gespeichert.
          Mit deiner Bestellnummer und E-Mail-Adresse kannst du den Bestellstatus abrufen.
        </p>
        <p>
          Für den Versand geben wir Name und Lieferadresse an den jeweiligen Versanddienstleister weiter, ggf. auch deine E-Mail-Adresse oder Telefonnummer
          für Zustellbenachrichtigungen.
        </p>

        <h2>5. Zahlung</h2>
        <p>
          Die Zahlung läuft über Stripe Payments Europe, Ltd. (Dublin, Irland). Kartendaten gibst du direkt auf der Zahlungsseite von Stripe ein; wir
          bekommen sie nie zu sehen. Stripe erhält dafür Name, E-Mail-Adresse, Rechnungsbetrag und die Zahlungsdaten (Art. 6 Abs. 1 lit. b DSGVO). Stripe
          kann Daten auch in die USA übertragen und ist dafür nach dem EU-US Data Privacy Framework zertifiziert.
        </p>
        <p>
          Wenn du PayPal wählst, wirst du über Stripe zu PayPal (Europe) S.à r.l. et Cie, S.C.A. (Luxemburg) weitergeleitet. PayPal erhält dabei die für
          die Zahlung nötigen Daten.
        </p>

        <h2>6. Kontakt</h2>
        <p>Wenn du uns per E-Mail schreibst, nutzen wir deine Angaben nur, um deine Anfrage zu beantworten (Art. 6 Abs. 1 lit. b bzw. f DSGVO).</p>

        <h2>7. Wie lange speichern wir?</h2>
        <p>
          Bestell- und Rechnungsdaten bewahren wir so lange auf, wie es Handels- und Steuerrecht verlangen (in der Regel 6 bzw. 8 Jahre, § 257 HGB, § 147 AO).
          Andere Daten löschen wir, sobald wir sie nicht mehr brauchen.
        </p>

        <h2>8. Deine Rechte</h2>
        <p>
          Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO).
          Schreib uns dafür einfach an {contact}. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der Behörde
          deines Bundeslands.
        </p>

        <h2>9. Verschlüsselung</h2>
        <p>Die gesamte Website wird verschlüsselt per HTTPS übertragen.</p>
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
          Hier fehlen noch Angaben (rot markiert). Sie müssen vor dem Livegang ergänzt werden.
        </p>
      )}
      <div className="prose-ymc mt-8">{p.body}</div>
    </div>
  );
}
