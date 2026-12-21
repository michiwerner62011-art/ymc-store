"use client";

import { useEffect, useState } from "react";
import { SHOP } from "@/lib/shop-config";
import { Sparkle } from "./Sparkle";

const TARGET = new Date(SHOP.releaseAt).getTime();
const UNITS = [
  { label: "Tage", ms: 86_400_000 },
  { label: "Std", ms: 3_600_000 },
  { label: "Min", ms: 60_000 },
  { label: "Sek", ms: 1000 },
] as const;

function split(left: number) {
  let rest = Math.max(0, left);
  return UNITS.map((u) => {
    const v = Math.floor(rest / u.ms);
    rest -= v * u.ms;
    return v;
  });
}

/** Release-Countdown im Logo-Stil. Zählt bis SHOP.releaseAt (deutsche Zeit), danach „Jetzt live“. */
export function Countdown() {
  // Erst nach dem Laden im Browser rechnen, damit Server und Browser dasselbe HTML haben
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const left = now === null ? null : TARGET - now;
  const live = left !== null && left <= 0;
  const values = left === null ? null : split(left);

  return (
    <section
      aria-label="Release-Countdown: 31. Dezember 2026 um 23:59 Uhr"
      className="relative overflow-hidden border-b border-line bg-[radial-gradient(120%_140%_at_50%_0%,rgba(76,141,255,0.22),transparent_60%)]"
    >
      <div className="wrap flex flex-col items-center gap-3 py-5 text-center md:flex-row md:justify-center md:gap-10 md:py-6">
        <div className="flex items-center gap-2">
          <Sparkle size={14} />
          <p className="font-[family-name:var(--font-graffiti)] text-xl text-sky md:text-2xl">
            {live ? "Release ist da" : "Release"}
            <span className="block text-sm font-semibold text-ink/70 [font-family:var(--font-archivo)]">31.12. · 23:59 Uhr</span>
          </p>
          <Sparkle size={10} delay={700} />
        </div>

        {live ? (
          <p className="display display-logo logo-glow text-[13vw] md:text-6xl">Jetzt live</p>
        ) : (
          <ol className="logo-glow flex items-start gap-1.5 sm:gap-3" role="timer" aria-live="off">
            {UNITS.map((u, i) => (
              <li key={u.label} className="flex items-start gap-1.5 sm:gap-3">
                <span className="flex w-[17vw] max-w-24 flex-col items-center sm:w-24">
                  <span className="display-logo text-center text-[12vw] leading-none tabular-nums sm:text-6xl md:text-7xl">
                    {values ? String(values[i]).padStart(2, "0") : "--"}
                  </span>
                  <span className="mt-1 text-[0.7rem] font-semibold uppercase tracking-wider text-ink/60">{u.label}</span>
                </span>
                {i < UNITS.length - 1 && <span className="display-logo pt-[0.08em] text-[9vw] leading-none sm:text-5xl">:</span>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
