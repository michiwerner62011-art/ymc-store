// Schneller Smoke-Test gegen einen laufenden Server: node tests/smoke.mjs [BASE_URL]
const base = process.argv[2] || process.env.BASE_URL || "http://localhost:3000";
const checks = [
  ["/", 200], ["/shop", 200], ["/ymc-cloud-logo-tee-sky-blue", 200], ["/ymc-cloud-logo-tee-white", 200], ["/ymc-cloud-logo-tee-black", 200], ["/product/cloud-logo-tee", 308], ["/collections", 200], ["/about", 200],
  ["/cart", 200], ["/checkout", 200], ["/track", 200], ["/info/impressum", 200], ["/sitemap.xml", 200],
  ["/robots.txt", 200], ["/product/gibt-es-nicht", 404], ["/ymc-gibt-es-nicht", 404], ["/api/admin/products", 401],
];
let failed = 0;
for (const [path, expected] of checks) {
  const res = await fetch(base + path, { redirect: "manual" });
  const ok = res.status === expected;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${path}  ${res.status}${ok ? "" : ` (erwartet ${expected})`}`);
}
const html = await (await fetch(base + "/ymc-cloud-logo-tee-sky-blue")).text();
const priceOk = html.includes("24,99");
if (!priceOk) failed++;
console.log(`${priceOk ? "PASS" : "FAIL"}  Preis 24,99 € auf der Produktseite`);
const bad = await fetch(base + "/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
const badOk = bad.status === 400;
if (!badOk) failed++;
console.log(`${badOk ? "PASS" : "FAIL"}  Checkout lehnt ungültige Daten ab (${bad.status})`);
console.log(failed ? `\n${failed} Test(s) fehlgeschlagen` : "\nAlle Smoke-Tests bestanden");
process.exit(failed ? 1 : 0);
