/**
 * Angaben für Impressum und Datenschutzerklärung.
 * Diese Daten müssen die Inhaber (Paul und Jonas) selbst eintragen – nichts davon wird erfunden.
 * Leere Felder erscheinen auf der Website als „[… ergänzen]“.
 */
export const LEGAL = {
  /** Vollständige Namen der Inhaber bzw. Firmenname mit Rechtsform, z. B. „YMC GbR, vertreten durch …“ */
  owner: "",
  /** Straße und Hausnummer (kein Postfach) */
  street: "",
  /** PLZ und Ort */
  city: "",
  country: "Deutschland",
  /** Telefonnummer oder eine andere schnelle Kontaktmöglichkeit */
  phone: "",
  /** USt-IdNr. – leer lassen, wenn keine vorhanden; dann greift ggf. die Kleinunternehmerregelung */
  vatId: "",
  /** true, wenn ihr Kleinunternehmer nach § 19 UStG seid */
  smallBusiness: false,
  /** Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV: Name und Anschrift */
  contentResponsible: "",
  /** Stand der Datenschutzerklärung */
  privacyDate: "Dezember 2026",
};

export const legalComplete = () => Boolean(LEGAL.owner && LEGAL.street && LEGAL.city && LEGAL.phone && LEGAL.contentResponsible);
