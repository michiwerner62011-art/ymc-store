import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server-utils";
import { stripeMode, testOrdersAllowed } from "@/lib/stripe";
import { LogoutButton } from "@/components/admin/LogoutButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const mode = stripeMode();
  const webhook = !!process.env.STRIPE_WEBHOOK_SECRET;
  return (
    <div className="min-h-svh bg-overcast">
      <header className="border-b border-line bg-black text-ink">
        <div className="wrap flex min-h-14 flex-wrap items-center gap-x-6 gap-y-2 py-2">
          <Link href="/admin" className="display text-xl">
            YMC Admin
          </Link>
          <nav className="flex gap-5 text-sm font-semibold">
            <Link href="/admin" className="hover:text-sky">
              Bestellungen
            </Link>
            <Link href="/admin/products" className="hover:text-sky">
              Produkte
            </Link>
            <Link href="/" className="hover:text-sky">
              Zum Shop
            </Link>
          </nav>
          <div className="ml-auto">
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="wrap flex flex-wrap gap-2 pt-4 text-xs font-semibold">
        <span className={`rounded-full px-3 py-1 ${mode === "none" ? "bg-white text-danger ring-1 ring-danger" : mode === "test" ? "bg-sky-soft" : "bg-ink text-white"}`}>
          Stripe: {mode === "none" ? "nicht verbunden" : mode === "test" ? "Testmodus" : "LIVE"}
        </span>
        <span className={`rounded-full px-3 py-1 ${webhook ? "bg-sky-soft" : "bg-white text-danger ring-1 ring-danger"}`}>
          Webhook: {webhook ? "konfiguriert" : "fehlt"}
        </span>
        {testOrdersAllowed() && <span className="rounded-full bg-white px-3 py-1 ring-1 ring-line">Testbestellungen erlaubt</span>}
      </div>
      <div className="wrap py-6">{children}</div>
    </div>
  );
}
