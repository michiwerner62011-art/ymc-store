import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackClient } from "@/components/TrackClient";

export const metadata: Metadata = {
  alternates: { canonical: "/track" },
  title: "Track Your Order",
  description: "Sendungsstatus deiner YMC Bestellung mit Bestellnummer und E-Mail-Adresse abrufen.",
};

export default function TrackPage() {
  return (
    <div className="wrap pt-8 md:pt-12">
      <h1 className="display text-[clamp(2.4rem,7vw,5rem)]">Track Your Order</h1>
      <p className="mt-4 max-w-[52ch] text-slate">
        Gib die Bestellnummer aus deiner Bestätigung und die E-Mail-Adresse ein, mit der du bestellt hast.
      </p>
      <Suspense>
        <TrackClient />
      </Suspense>
    </div>
  );
}
