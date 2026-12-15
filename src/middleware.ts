import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/session";

const CANONICAL = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://youngmoneychaser.com");

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 1) Domain: www → ohne www, http → https (nur in Produktion; nicht für den Stripe-Webhook)
  if (process.env.NODE_ENV === "production" && CANONICAL.protocol === "https:" && !pathname.startsWith("/api/stripe/")) {
    const host = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").toLowerCase().split(":")[0];
    const proto = req.headers.get("x-forwarded-proto");
    const isWww = host === `www.${CANONICAL.hostname}`;
    const isHttp = host === CANONICAL.hostname && proto === "http";
    if (isWww || isHttp) {
      return NextResponse.redirect(new URL(pathname + search, CANONICAL.origin), 308);
    }
  }

  // 2) Admin-Schutz
  const isAdminArea = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  if (!isAdminArea) return NextResponse.next();
  const isLogin = pathname === "/admin/login" || pathname === "/api/admin/login";
  if (isLogin) return NextResponse.next();

  const ok = await verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
  if (ok) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|images/|icon.png|favicon.ico|robots.txt|sitemap.xml).*)"],
};
