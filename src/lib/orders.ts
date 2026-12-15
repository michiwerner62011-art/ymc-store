import "server-only";
import crypto from "node:crypto";
import { query, queryOne, now } from "./db";
import type { Address, FulfilmentStatus, Order, OrderEvent, OrderItem, PaymentStatus } from "./types";

type Row = {
  id: number;
  number: string;
  email: string;
  phone: string | null;
  status: string;
  payment_status: string;
  payment_method: string;
  shipping_method: string;
  items: string;
  address: string;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  stripe_session_id: string | null;
  carrier: string | null;
  tracking_number: string | null;
  is_test: number;
  is_demo: number;
  created_at: string;
  updated_at: string;
};

function toOrder(r: Row): Order {
  return {
    id: Number(r.id),
    number: r.number,
    email: r.email,
    phone: r.phone,
    status: r.status as FulfilmentStatus,
    paymentStatus: r.payment_status as PaymentStatus,
    paymentMethod: r.payment_method,
    shippingMethod: r.shipping_method,
    items: JSON.parse(r.items) as OrderItem[],
    address: JSON.parse(r.address) as Address,
    subtotalCents: Number(r.subtotal_cents),
    shippingCents: Number(r.shipping_cents),
    totalCents: Number(r.total_cents),
    stripeSessionId: r.stripe_session_id,
    carrier: r.carrier,
    trackingNumber: r.tracking_number,
    isTest: !!Number(r.is_test),
    isDemo: !!Number(r.is_demo),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// Ohne leicht verwechselbare Zeichen (0/O, 1/I)
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newOrderNumber(): string {
  const bytes = crypto.randomBytes(8);
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return `YMC-${s}`;
}

export async function createOrder(input: {
  email: string;
  phone: string | null;
  paymentMethod: string;
  shippingMethod: string;
  items: OrderItem[];
  address: Address;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  isTest: boolean;
}): Promise<Order> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const number = newOrderNumber();
    try {
      const status: FulfilmentStatus = input.isTest ? "received" : "pending_payment";
      const t = now();
      const r = await query<{ id: number }>(
        `INSERT INTO orders (number, email, phone, status, payment_status, payment_method, shipping_method, items, address,
          subtotal_cents, shipping_cents, total_cents, is_test, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14) RETURNING id`,
        [
          number,
          input.email.toLowerCase(),
          input.phone,
          status,
          input.isTest ? "test_unpaid" : "pending",
          input.paymentMethod,
          input.shippingMethod,
          JSON.stringify(input.items),
          JSON.stringify(input.address),
          input.subtotalCents,
          input.shippingCents,
          input.totalCents,
          input.isTest ? 1 : 0,
          t,
        ],
      );
      const id = Number(r[0].id);
      await addEvent(id, status, input.isTest ? "Testbestellung ohne Zahlung" : null);
      return (await getOrderById(id))!;
    } catch (e) {
      if (/unique|duplicate/i.test(String(e)) && attempt < 4) continue;
      throw e;
    }
  }
  throw new Error("Bestellnummer konnte nicht erzeugt werden");
}

export async function getOrderById(id: number): Promise<Order | null> {
  const r = await queryOne<Row>("SELECT * FROM orders WHERE id = $1", [id]);
  return r ? toOrder(r) : null;
}

export async function getOrderBySession(sessionId: string): Promise<Order | null> {
  const r = await queryOne<Row>("SELECT * FROM orders WHERE stripe_session_id = $1", [sessionId]);
  return r ? toOrder(r) : null;
}

export async function getOrderByNumber(number: string): Promise<Order | null> {
  const r = await queryOne<Row>("SELECT * FROM orders WHERE number = $1", [number.toUpperCase()]);
  return r ? toOrder(r) : null;
}

/** Für Order Tracking: Bestellnummer UND E-Mail müssen passen. */
export async function findOrderForCustomer(number: string, email: string): Promise<Order | null> {
  const o = await getOrderByNumber(number.trim());
  if (!o) return null;
  const a = Buffer.from(o.email.toLowerCase());
  const b = Buffer.from(email.trim().toLowerCase());
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return o;
}

export async function setStripeSession(orderId: number, sessionId: string) {
  await query("UPDATE orders SET stripe_session_id = $1, updated_at = $2 WHERE id = $3", [sessionId, now(), orderId]);
}

/** Idempotent: markiert eine Bestellung als bezahlt (nur nach Bestätigung durch Stripe aufrufen). */
export async function markPaid(orderId: number) {
  // Nur eine Anfrage gewinnt (Webhook und Bestätigungsseite können gleichzeitig kommen)
  const r = await query<{ id: number }>(
    "UPDATE orders SET payment_status = 'paid', status = CASE WHEN status = 'pending_payment' THEN 'received' ELSE status END, updated_at = $1 WHERE id = $2 AND payment_status <> 'paid' RETURNING id",
    [now(), orderId],
  );
  if (r.length) await addEvent(orderId, "received", "Zahlung bestätigt");
}

export async function markPaymentFailed(orderId: number, status: "failed" | "expired") {
  const r = await query<{ id: number }>(
    "UPDATE orders SET payment_status = $1, status = 'canceled', updated_at = $2 WHERE id = $3 AND payment_status NOT IN ('paid', 'failed', 'expired') RETURNING id",
    [status, now(), orderId],
  );
  if (r.length) await addEvent(orderId, "canceled", status === "expired" ? "Checkout abgelaufen" : "Zahlung fehlgeschlagen");
}

export async function addEvent(orderId: number, status: FulfilmentStatus, note: string | null) {
  await query("INSERT INTO order_events (order_id, status, note, created_at) VALUES ($1, $2, $3, $4)", [orderId, status, note, now()]);
}

export async function getEvents(orderId: number): Promise<OrderEvent[]> {
  const rows = await query<{ status: string; note: string | null; created_at: string }>(
    "SELECT status, note, created_at FROM order_events WHERE order_id = $1 ORDER BY created_at ASC, id ASC",
    [orderId],
  );
  return rows.map((e) => ({ status: e.status as FulfilmentStatus, note: e.note, createdAt: e.created_at }));
}

export async function listOrders(filter?: { status?: string; q?: string }): Promise<Order[]> {
  const where: string[] = [];
  const args: string[] = [];
  if (filter?.status) {
    args.push(filter.status);
    where.push(`status = $${args.length}`);
  }
  if (filter?.q) {
    args.push(`%${filter.q.toLowerCase()}%`);
    where.push(`(LOWER(number) LIKE $${args.length} OR LOWER(email) LIKE $${args.length})`);
  }
  const rows = await query<Row>(`SELECT * FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 500`, args);
  return rows.map(toOrder);
}

export async function updateFulfilment(
  orderId: number,
  patch: { status?: FulfilmentStatus; note?: string | null; carrier?: string | null; trackingNumber?: string | null },
) {
  const o = await getOrderById(orderId);
  if (!o) throw new Error("Bestellung nicht gefunden");
  await query("UPDATE orders SET status = $1, carrier = $2, tracking_number = $3, updated_at = $4 WHERE id = $5", [
    patch.status ?? o.status,
    patch.carrier !== undefined ? patch.carrier : o.carrier,
    patch.trackingNumber !== undefined ? patch.trackingNumber : o.trackingNumber,
    now(),
    orderId,
  ]);
  if (patch.status && patch.status !== o.status) await addEvent(orderId, patch.status, patch.note ?? null);
}
