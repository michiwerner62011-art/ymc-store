import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
const securityHeaders = [
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Auf Netlify setzt die Plattform die öffentliche Adresse als URL (z. B. https://ymc-store.netlify.app).
// Ein explizit gesetztes NEXT_PUBLIC_SITE_URL (später https://youngmoneychaser.com) hat Vorrang.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "https://youngmoneychaser.com";

const nextConfig: NextConfig = {
  // Docker/eigener Server: standalone. Netlify verpackt die App selbst.
  output: process.env.NETLIFY ? undefined : "standalone",
  env: { NEXT_PUBLIC_SITE_URL: siteUrl },
  serverExternalPackages: ["@netlify/database", "pg"],
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
