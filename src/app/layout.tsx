import { legalComplete } from "@/lib/legal";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer, Toasts } from "@/components/CartDrawer";
import { SHOP } from "@/lib/shop-config";

const archivo = localFont({
  src: [
    { path: "../fonts/archivo-latin-standard-normal.woff2", style: "normal" },
    { path: "../fonts/archivo-latin-ext-standard-normal.woff2", style: "normal" },
  ],
  variable: "--font-archivo",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const sedgwick = localFont({
  src: "../fonts/sedgwick-ave-display-latin-400-normal.woff2",
  variable: "--font-sedgwick",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  // Solange Impressum-Angaben fehlen, soll Google die Seite nicht anzeigen.
  robots: legalComplete() ? undefined : { index: false, follow: true },
  metadataBase: new URL(SHOP.siteUrl),
  title: { default: "YMC – Young Money Chaser | Official Store", template: "%s | YMC – Young Money Chaser" },
  applicationName: "YMC – Young Money Chaser",
  alternates: { canonical: "/" },
  description: "YMC – Young Money Chaser. Built for those who chase more. Cloud Logo Tees in Sky Blue, White und Black für 25 €.",
  openGraph: {
    type: "website",
    siteName: "YMC – Young Money Chaser",
    url: "/",
    locale: "de_DE",
    images: [{ url: "/images/hero-ymc.jpg", width: 941, height: 1671, alt: "YMC Cloud Logo Tees vor einem schwarzen Auto" }],
  },
  icons: { icon: "/icon.png", apple: "/icon.png" },
  twitter: { card: "summary_large_image", title: "YMC – Young Money Chaser", description: "Built for those who chase more." },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${archivo.variable} ${sedgwick.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-cobalt focus:px-5 focus:py-3 focus:text-white">
          Zum Inhalt springen
        </a>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <CartDrawer />
          <Toasts />
        </CartProvider>
      </body>
    </html>
  );
}
