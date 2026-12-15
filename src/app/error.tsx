"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap py-24">
      <h1 className="display text-4xl">Etwas ist schiefgelaufen.</h1>
      <p className="mt-4 text-slate">Die Seite konnte nicht geladen werden. Versuche es noch einmal.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-8">
        Erneut laden
      </button>
    </div>
  );
}
