import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminPasswords, verifySessionToken } from "./session";
import { SHOP } from "./shop-config";

/** Einfaches In-Memory-Rate-Limit (pro Prozess). Für mehrere Instanzen durch Redis o. Ä. ersetzen. */
const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return true;
  }
  b.count++;
  return b.count <= limit;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-nf-client-connection-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
}

export function checkPassword(input: string): boolean {
  const a = crypto.createHash("sha256").update(input).digest();
  let ok = false;
  // alle Passwörter prüfen (konstante Laufzeit, kein frühes Abbrechen)
  for (const expected of adminPasswords()) {
    const b = crypto.createHash("sha256").update(expected).digest();
    if (crypto.timingSafeEqual(a, b)) ok = true;
  }
  return ok;
}

export async function isAdmin(): Promise<boolean> {
  const c = await cookies();
  return verifySessionToken(c.get(ADMIN_COOKIE)?.value);
}

/** Schutz für Admin-API: gültige Session + Same-Origin-Anfrage (CSRF). */
export async function requireAdminApi(): Promise<NextResponse | null> {
  if (!(await isAdmin())) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") || h.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "Ungültige Herkunft der Anfrage" }, { status: 403 });
  }
  return null;
}

export function siteUrl(): string {
  return SHOP.siteUrl;
}
