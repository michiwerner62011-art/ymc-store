"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          const next = params.get("next");
          router.replace(next && next.startsWith("/admin") ? next : "/admin");
          router.refresh();
        } else {
          setError(data.error ?? "Anmeldung fehlgeschlagen");
          setBusy(false);
        }
      }}
    >
      <label htmlFor="pw" className="label">
        Passwort
      </label>
      <input id="pw" type="password" autoComplete="current-password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={!!error} />
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy || !pw}>
        {busy ? "Wird geprüft" : "Anmelden"}
      </button>
    </form>
  );
}
