import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminConfigured } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="grid min-h-svh place-items-center bg-black px-5">
      <div className="w-full max-w-sm rounded-md bg-paper p-8">
        <p className="display text-4xl">YMC</p>
        <h1 className="mb-6 mt-1 text-slate">Admin</h1>
        {adminConfigured() ? (
          <Suspense>
            <LoginForm />
          </Suspense>
        ) : (
          <p role="alert" className="text-sm font-semibold text-danger">
            Der Admin-Zugang ist noch nicht eingerichtet. Setze die Umgebungsvariable ADMIN_PASSWORD (mind. 12 Zeichen) und starte bzw. deploye neu.
          </p>
        )}
      </div>
    </div>
  );
}
