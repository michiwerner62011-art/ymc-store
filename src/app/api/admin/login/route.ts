import { NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_TTL_SECONDS, adminConfigured, createSessionToken } from "@/lib/session";
import { checkPassword, clientIp, rateLimit } from "@/lib/server-utils";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!adminConfigured()) {
    return NextResponse.json(
      { error: "Admin ist nicht eingerichtet. Setze die Umgebungsvariable ADMIN_PASSWORD (mind. 12 Zeichen)." },
      { status: 503 },
    );
  }
  if (!rateLimit(`login:${await clientIp()}`, 5, 15 * 60_000)) {
    return NextResponse.json({ error: "Zu viele Anmeldeversuche. Bitte warte 15 Minuten." }, { status: 429 });
  }
  const body = (await req.json().catch(() => ({}))) as { password?: string };
  if (typeof body.password !== "string" || !checkPassword(body.password)) {
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ error: "Das Passwort ist falsch." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}
