# YMC – Young Money Chaser · Online-Shop

**youngmoneychaser.com** · Next.js 15 · React 19 · TypeScript · Tailwind CSS 4 · Stripe Checkout · Postgres (Netlify Database) bzw. SQLite lokal

## Schnellstart (lokal)

Voraussetzung: **Node.js 22.13 oder neuer** (wegen der eingebauten SQLite-Datenbank).

```bash
npm install
cp .env.example .env.local     # Werte eintragen, siehe unten
npm run dev                    # http://localhost:3000
```

In `.env.local` mindestens setzen:

| Variable | Wofür |
|---|---|
| `ADMIN_PASSWORD` | Passwort für `/admin` (mind. 12 Zeichen) |
| `ADMIN_SESSION_SECRET` | Zufallswert, mind. 32 Zeichen: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `STRIPE_SECRET_KEY` | Stripe-Testschlüssel `sk_test_…` (Dashboard → Entwickler → API-Schlüssel) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` (siehe „Stripe einrichten“) |
| `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_CONTACT_EMAIL` | Footer- und Kontaktangaben |

Ohne Stripe-Schlüssel und mit `ALLOW_TEST_ORDERS=true` läuft der Checkout im **Entwicklungsmodus**: Bestellungen werden gespeichert, aber überall als „Testbestellung, nicht bezahlt“ markiert. Im Produktionsmodus ist das automatisch abgeschaltet.

Die Datenbank (`data/ymc.db`) und hochgeladene Bilder (`data/uploads`) entstehen beim ersten Start automatisch. Das Produkt wird aus `src/lib/seed-products.ts` angelegt.

## Seiten

| URL | Inhalt |
|---|---|
| `/` | Hero mit Logo in Wolken und BMW-Shooting, Produkte, Markenbereich, Lookbook |
| `/shop` | Alle Produkte, Filter (Colorway, Größe), Suche, Sortierung |
| `/ymc-cloud-logo-tee-sky-blue` (je Colorway) | Produktseite: 2D-Galerie mit Zoom, Colorway, Größe, Menge, Add to Cart, Buy Now |
| `/product/…` | alte Adressen, leiten dauerhaft (308) auf das neue Schema um |
| `/cart`, `/checkout` | Warenkorb und 5-stufiger Checkout |
| `/track` | Track Your Order (Bestellnummer + E-Mail) |
| `/collections`, `/about` | Collection und Marke |
| `/info/…` | Impressum, Datenschutz, AGB, Widerruf, Versand, Rückgabe, Kontakt |
| `/admin` | Bestellungen und Produkte (passwortgeschützt) |

## URL-Schema (wie bei StockX)

Jede Colorway hat eine eigene, sprechende Adresse direkt unter der Domain:

- https://youngmoneychaser.com/ymc-cloud-logo-tee-sky-blue
- https://youngmoneychaser.com/ymc-cloud-logo-tee-white
- https://youngmoneychaser.com/ymc-cloud-logo-tee-black

Schema: `/ymc-<produkt-slug>-<colorway-name>` (`src/lib/urls.ts`). Neue Produkte aus dem Admin bekommen das automatisch. Parameter wie `?utm_source=…&gclid=…` in StockX-Links sind nur Werbe-Tracking von Google Ads; sie funktionieren hier genauso, ohne dass etwas eingerichtet werden muss.

## Produktbilder

- `public/images/product-*.jpg`: Frontansicht auf Weiß im Stil klassischer Shop-Produktfotos, mit Baumwoll-Jersey-Struktur. Es sind **digitale Darstellungen**, keine Fotos: Dein Originalprint ist unverändert auf das Shirt gesetzt, nur mit Stofflicht belegt. Auf der Produktseite steht darunter ein kurzer Hinweis, danach folgen die echten Fotos.
- Erzeugt mit `scripts/tee_render.py` (Python, OpenCV, cairo). Sobald du echte Studiofotos hast (weißer Hintergrund, flach von vorne), lade sie im Admin hoch und schieb sie an erste Stelle.
- Wolken: `public/images/cloud-*.webp` und das kachelbare Wolkenband `cloud-band.webp` (Übergänge zwischen den Abschnitten), erzeugt mit `scripts/clouds.py`. Alle Animationen stoppen, wenn im Betriebssystem „Bewegung reduzieren“ aktiv ist.

## Stripe einrichten (Testmodus)

1. Konto auf stripe.com anlegen und im Dashboard den **Testmodus** aktivieren.
2. `sk_test_…` als `STRIPE_SECRET_KEY` eintragen.
3. Unter Einstellungen → Zahlungsmethoden: **Karte** und **PayPal** aktivieren (Apple Pay / Google Pay laufen über „Karte“).
4. Webhook lokal testen mit der Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Den angezeigten `whsec_…` als `STRIPE_WEBHOOK_SECRET` eintragen.
5. Testkarte im Checkout: `4242 4242 4242 4242`, beliebiges künftiges Datum, beliebige Prüfziffer.

So läuft eine Zahlung: Der Server berechnet Preise **immer selbst aus der Datenbank** und legt die Bestellung als „Zahlung ausstehend“ an. Danach geht es weiter zu Stripe Checkout. Kartendaten berührt der Shop nie. Als bezahlt gilt eine Bestellung erst, wenn Stripe das bestätigt (Webhook bzw. Prüfung der Session auf der Bestätigungsseite).

Für die Produktion: Webhook im Stripe-Dashboard auf `https://deine-domain.de/api/stripe/webhook` anlegen, mit den Events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` und `checkout.session.expired`.

## Admin

`/admin` → Login mit einem der Admin-Passwörter. Bis zu drei Personen: `ADMIN_PASSWORD`, `ADMIN_PASSWORD_2`, `ADMIN_PASSWORD_3` (jeweils mind. 12 Zeichen, in Netlify unter Environment variables). Session-Cookie: HttpOnly, SameSite=Strict, signiert, 8 h gültig. Anmeldeversuche sind begrenzt, und Admin-APIs prüfen zusätzlich die Herkunft der Anfrage.

- **Bestellungen:** Liste, Suche, Statusfilter; Status ändern (Order Received → … → Delivered, Storniert), Versanddienstleister und Sendungsnummer eintragen. Kunden sehen das sofort unter Track Your Order. Unbezahlte Bestellungen können erst nach Zahlungseingang weiterbearbeitet werden.
- **Produkte:** Name, Slug, Preis, Beschreibung, Größen, Details, Sichtbarkeit; Colorways mit Farbe und Fotos (Upload JPG/PNG/WebP bis 8 MB, Reihenfolge, Alt-Texte); Frontprint für die 3D-Ansicht; interne Liste offener Angaben.

## Tests

```bash
npm run typecheck                 # TypeScript
npm run build                     # Production-Build
npm test                          # Smoke-Test gegen laufenden Server (npm run dev)
ADMIN_PASSWORD=… npm run test:e2e # Browser-Test (Python + Playwright: pip install playwright && playwright install chromium)
```

Der E2E-Test prüft auf Desktop (1440 px) und iPhone-Größe (390 px): alle Seiten ohne horizontales Überlaufen, Galerie (Pfeile, Wischen, Zoom), Colorway-Wechsel mit eigener URL, Pflicht-Größenauswahl, Warenkorb (Menge, Summen, Versand, Speicherung), Checkout mit Validierung, Testbestellung, Tracking (inkl. falscher E-Mail), mobiles Menü und Filter, Admin-Schutz, Statusänderung, Preisänderung, Manipulationsschutz beim Preis.

## Online stellen mit Netlify (kostenlos, kommerziell erlaubt)

Warum Netlify statt Vercel: Vercels Gratis-Tarif („Hobby“) ist laut den Fair-Use-Richtlinien nur für nicht-kommerzielle Nutzung erlaubt. Ein Shop bräuchte dort den Pro-Tarif (kostenpflichtig). Netlifys Free-Plan erlaubt kommerzielle Projekte und bringt Postgres-Datenbank (Netlify Database) und Datei-Speicher (Netlify Blobs) mit.

1. Code auf GitHub (privates Repository, z. B. `ymc-store`).
2. Auf netlify.com mit GitHub anmelden → **Add new project → Import an existing project → GitHub → ymc-store**.
3. Projektname `ymc-store` → Adresse wird `https://ymc-store.netlify.app`.
4. Unter **Environment variables** eintragen:
   - `ADMIN_PASSWORD` – dein Admin-Passwort (mind. 12 Zeichen)
   - optional `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (Testmodus), `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`
5. **Deploy**. Die Datenbank wird beim Deploy automatisch angelegt (`netlify/database/migrations`), das Produkt beim ersten Aufruf eingetragen. Bild-Uploads im Admin landen in Netlify Blobs.

Jeder Push auf `main` veröffentlicht automatisch neu. Ohne Stripe-Schlüssel ist der Shop vollständig ansehbar; „Zahlungspflichtig bestellen“ meldet dann klar, dass die Zahlung noch nicht eingerichtet ist.

Hinweis: Das Rate-Limit für Login und Tracking ist pro Server-Instanz. Für sehr hohen Traffic später durch einen zentralen Speicher ersetzen.

## Domain youngmoneychaser.com verbinden

Im Projekt ist bereits alles auf die Domain eingestellt: Canonical-URLs, Sitemap (`/sitemap.xml`), `robots.txt`, Open Graph, Seitentitel, HTTPS-Erzwingung mit HSTS und Weiterleitung von `www.` und `http://` auf `https://youngmoneychaser.com` (308).

**1. Domain registrieren:** bei einem Anbieter deiner Wahl (z. B. INWX, Namecheap, Cloudflare Registrar, IONOS). Dort siehst du auch, ob sie noch frei ist. Die Domain kaufst du selbst; aus dem Projekt heraus wird nichts gekauft.

**2. In Netlify:** Project configuration → **Domain management → Add a domain** → `youngmoneychaser.com`. Netlify zeigt dir die DNS-Einträge an, typischerweise:

| Typ | Name | Wert |
|---|---|---|
| A | `@` | `75.2.60.5` (Netlify Load Balancer – den Wert aus deinem Netlify-Dashboard nehmen) |
| CNAME | `www` | `ymc-store.netlify.app` |

Alternativ die Nameserver der Domain auf Netlify DNS umstellen, dann setzt Netlify alles selbst.

**3. HTTPS:** Sobald DNS greift (Minuten bis wenige Stunden), stellt Netlify automatisch ein Let's-Encrypt-Zertifikat aus. Unter Domain management → HTTPS „Verify DNS configuration“ klicken, falls es nicht von allein startet.

**4. Umgebungsvariable** `NEXT_PUBLIC_SITE_URL=https://youngmoneychaser.com` in Netlify setzen und neu deployen. Dann zeigen Canonicals, Sitemap und Stripe-Rücksprünge auf die Domain, und `www.` leitet auf die Hauptdomain um.

### Alternative: eigener Server mit Docker

Server mieten (z. B. Hetzner-VPS), A/AAAA-Eintrag auf dessen IP, dann:

```bash
docker build -t ymc-store .
docker run -d --restart unless-stopped -p 3000:3000 -v ymc-data:/data --env-file .env.production ymc-store
```

In `.env.production`: `NEXT_PUBLIC_SITE_URL=https://youngmoneychaser.com`, die Stripe-Schlüssel, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `ALLOW_TEST_ORDERS=false`, `SEED_DEMO_ORDER=false`.

**HTTPS mit Caddy:** `deploy/Caddyfile` nach `/etc/caddy/Caddyfile` kopieren und `systemctl reload caddy`. Caddy holt das Zertifikat automatisch und leitet `www` auf die Hauptdomain um.

**Stripe-Webhook** im Stripe-Dashboard auf `https://youngmoneychaser.com/api/stripe/webhook` anlegen (siehe oben). Immer die Adresse ohne `www` verwenden.

**Google Search Console:** Domain bestätigen und `https://youngmoneychaser.com/sitemap.xml` einreichen.

**Checkliste vor dem Livegang**

- [ ] Impressum, Datenschutzerklärung, AGB und Widerrufsbelehrung ergänzen (`src/app/info/[slug]/page.tsx`)
- [ ] Größen bestätigen und Maßtabelle ergänzen, Material- und Pflegeangaben, endgültiger Produktname (Admin → Produkte)
- [ ] Versandkosten, Lieferzeiten und Steuerhinweis prüfen (`src/lib/shop-config.ts`)
- [ ] Stripe auf Live-Schlüssel umstellen und Live-Webhook anlegen
- [ ] `ALLOW_TEST_ORDERS=false`, `SEED_DEMO_ORDER=false`
- [ ] Instagram-URL und Kontakt-E-Mail setzen
- [ ] Echte Studiofotos (Front auf Weiß) im Admin hochladen und an erste Stelle setzen
- [ ] Bestellbestätigungs-E-Mails: Stripe-Belege aktivieren (Einstellungen → E-Mails) oder einen Mail-Dienst wie Resend anbinden

## Projektstruktur

```
src/app/                Seiten und API-Routen (App Router)
src/components/         UI-Komponenten (Galerie, Warenkorb, Checkout …), admin/ = Admin-UI
scripts/                Generatoren für Produktbilder und Wolken (Python)
src/lib/                Datenbank, Produkte, Bestellungen, Stripe, Session, Konfiguration
public/images/          Aufbereitete Fotos und freigestellter Print
tests/                  Smoke- und E-2-E-Tests
```

## Bildaufbereitung

- `ymc-print.png`: dein Logo-Artwork mit transparentem Hintergrund. Nur der äußere weiße Hintergrund wurde entfernt, das Motiv selbst ist unverändert.
- Hero und Collection: Zuschnitt des BMW-Fotos **ohne** das Schild der Schlosserei mit Telefonnummer (fremdes Unternehmen). Das Kennzeichen war bereits unkenntlich.
- Das Foto mit dem schwarzen Under-Armour-Shirt wird nicht verwendet, weil darauf ein fremdes Markenlogo zu sehen ist.
- Im Footer steht ein Hinweis, dass keine Verbindung zur BMW AG besteht.
