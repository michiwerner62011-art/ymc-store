import "server-only";
import fs from "node:fs";
import path from "node:path";
import { SEED_PRODUCTS } from "./seed-products";

/**
 * Datenbank-Adapter mit zwei Backends:
 *  - Postgres: Netlify Database (NETLIFY_DB_URL, automatisch auf Netlify) oder jede andere Postgres-DB (DATABASE_URL)
 *  - SQLite:   lokale Entwicklung / eigener Server (Datei unter DATA_DIR)
 * SQL wird im Postgres-Stil mit $1, $2 … geschrieben; für SQLite wird auf ?1, ?2 … umgesetzt.
 */

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const PG_URL = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL || "";
export const DIALECT: "postgres" | "sqlite" = PG_URL ? "postgres" : "sqlite";

type Row = Record<string, unknown>;
type Runner = (sql: string, params: unknown[]) => Promise<Row[]>;

const g = globalThis as unknown as { __ymcDb?: Promise<Runner> };

async function createRunner(): Promise<Runner> {
  if (DIALECT === "postgres") {
    const { getDatabase } = await import("@netlify/database");
    const { pool } = getDatabase({ connectionString: PG_URL });
    const run: Runner = async (sql, params) => {
      const r = await (pool as unknown as { query: (s: string, p: unknown[]) => Promise<{ rows: Row[] }> }).query(sql, params);
      return r.rows;
    };
    await migrate(run);
    await seed(run);
    return run;
  }
  const { DatabaseSync } = await import("node:sqlite");
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(DATA_DIR, "ymc.db"));
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  const run: Runner = async (sql, params) => {
    const stmt = db.prepare(sql.replace(/\$(\d+)/g, "?$1"));
    const p = params as (string | number | null)[];
    // Statements mit Ergebnis (SELECT / RETURNING) liefern Zeilen, sonst nur ausführen
    if (/^\s*select|returning/i.test(sql)) return stmt.all(...p) as Row[];
    stmt.run(...p);
    return [];
  };
  await migrate(run);
  await seed(run);
  return run;
}

/** Führt eine Abfrage aus und liefert die Zeilen. */
export async function query<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  if (!g.__ymcDb) {
    g.__ymcDb = createRunner().catch((e) => {
      g.__ymcDb = undefined;
      throw e;
    });
  }
  const run = await g.__ymcDb;
  return (await run(sql, params)) as T[];
}

export async function queryOne<T = Row>(sql: string, params: unknown[] = []): Promise<T | null> {
  return (await query<T>(sql, params))[0] ?? null;
}

export const now = () => new Date().toISOString();

/** Schema – identisch zur Netlify-Migration in netlify/database/migrations. Idempotent. */
async function migrate(run: Runner) {
  const id = DIALECT === "postgres" ? "SERIAL PRIMARY KEY" : "INTEGER PRIMARY KEY AUTOINCREMENT";
  const stmts = [
    `CREATE TABLE IF NOT EXISTS products (
      id ${id},
      slug TEXT NOT NULL UNIQUE,
      data TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS orders (
      id ${id},
      number TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      phone TEXT,
      status TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      shipping_method TEXT NOT NULL,
      items TEXT NOT NULL,
      address TEXT NOT NULL,
      subtotal_cents INTEGER NOT NULL,
      shipping_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      stripe_session_id TEXT UNIQUE,
      carrier TEXT,
      tracking_number TEXT,
      is_test INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS order_events (
      id ${id},
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_events_order ON order_events(order_id)`,
  ];
  for (const s of stmts) await run(s, []);
}

async function seed(run: Runner) {
  const c = (await run("SELECT COUNT(*) AS c FROM products", []))[0] as { c: number | string };
  if (Number(c.c) === 0) {
    for (const p of SEED_PRODUCTS) {
      const { slug, active, sort, ...data } = p;
      // ON CONFLICT schützt vor doppeltem Seeding, wenn mehrere Instanzen gleichzeitig starten
      await run("INSERT INTO products (slug, data, active, sort, created_at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (slug) DO NOTHING", [
        slug,
        JSON.stringify(data),
        active ? 1 : 0,
        sort,
        now(),
      ]);
    }
  }

  // Gekennzeichnete Demo-Bestellung für Order Tracking (nie in Produktion)
  if (process.env.SEED_DEMO_ORDER === "true" && process.env.NODE_ENV !== "production") {
    const exists = await run("SELECT id FROM orders WHERE number = 'YMC-DEMO01'", []);
    if (!exists.length) {
      const items = [{ productId: 1, name: "Cloud Logo Tee", colorway: "sky", colorwayName: "Sky Blue", size: "M", qty: 1, unitPriceCents: 2500, image: "/images/product-sky.jpg" }];
      const address = { firstName: "Demo", lastName: "Kunde", street: "Beispielstraße 1", postalCode: "00000", city: "Demostadt", country: "DE" };
      const day = 86400000;
      const t = Date.now();
      const r = await run(
        `INSERT INTO orders (number, email, status, payment_status, payment_method, shipping_method, items, address,
          subtotal_cents, shipping_cents, total_cents, is_test, is_demo, created_at, updated_at)
         VALUES ('YMC-DEMO01', 'demo@ymc.local', 'shipped', 'test_unpaid', 'card', 'standard', $1, $2, 2500, 490, 2990, 1, 1, $3, $3)
         ON CONFLICT (number) DO NOTHING RETURNING id`,
        [JSON.stringify(items), JSON.stringify(address), new Date(t - 3 * day).toISOString()],
      );
      const oid = r[0]?.id;
      if (oid) {
        for (const [st, note, d] of [
          ["received", "Demo-Daten", 3],
          ["processing", "Demo-Daten", 2],
          ["shipped", "Demo-Daten – keine echte Sendung", 1],
        ] as const) {
          await run("INSERT INTO order_events (order_id, status, note, created_at) VALUES ($1, $2, $3, $4)", [oid, st, note, new Date(t - d * day).toISOString()]);
        }
      }
    }
  }
}
