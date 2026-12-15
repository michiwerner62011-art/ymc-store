/**
 * Signierte Admin-Session (HMAC-SHA256 über Web Crypto).
 * Läuft sowohl in der Middleware (Edge) als auch in Route Handlern (Node).
 */
export const ADMIN_COOKIE = "ymc_admin";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

/** Bis zu drei Admins (z. B. du und deine zwei Kollegen), jeder mit eigenem Passwort (mind. 12 Zeichen). */
export function adminPasswords(): string[] {
  return [process.env.ADMIN_PASSWORD, process.env.ADMIN_PASSWORD_2, process.env.ADMIN_PASSWORD_3].filter(
    (p): p is string => typeof p === "string" && p.length >= 12,
  );
}

function secret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (s && s.length >= 32) return s;
  // Ohne eigenes Secret wird der Signaturschlüssel aus den Admin-Passwörtern abgeleitet:
  // genauso geheim wie die Passwörter; eine Passwortänderung meldet alle Sitzungen ab.
  const pws = adminPasswords();
  return pws.length ? `ymc-admin-session-v1:${pws.join("\u0000")}` : null;
}

async function hmac(data: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(): Promise<string> {
  const s = secret();
  if (!s) throw new Error("Kein Admin-Passwort gesetzt (ADMIN_PASSWORD, mind. 12 Zeichen)");
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `admin.${exp}`;
  return `${payload}.${await hmac(payload, s)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  const s = secret();
  if (!s || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "admin") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  return safeEqual(parts[2], await hmac(`${parts[0]}.${parts[1]}`, s));
}

export function adminConfigured(): boolean {
  return adminPasswords().length > 0 && !!secret();
}
