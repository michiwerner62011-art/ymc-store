import { NextResponse } from "next/server";
import { z } from "zod";
import { findOrderForCustomer, getEvents } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/server-utils";

export const runtime = "nodejs";

const schema = z.object({
  orderNumber: z.string().trim().min(6).max(20),
  email: z.string().trim().email().max(200),
});

export async function POST(req: Request) {
  if (!rateLimit(`track:${await clientIp()}`, 10, 10 * 60_000)) {
    return NextResponse.json({ error: "Zu viele Anfragen. Bitte versuche es in ein paar Minuten erneut." }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Bitte gib Bestellnummer und E-Mail-Adresse vollständig ein." }, { status: 400 });
  }
  const order = await findOrderForCustomer(parsed.data.orderNumber, parsed.data.email);
  if (!order) {
    // Bewusst identische Meldung, egal ob Nummer oder E-Mail falsch ist.
    return NextResponse.json(
      { error: "Wir haben keine Bestellung mit dieser Kombination gefunden. Prüfe die Bestellnummer aus deiner Bestätigung und die E-Mail-Adresse." },
      { status: 404 },
    );
  }
  // Nur das Nötigste zurückgeben – keine vollständige Adresse.
  return NextResponse.json({
    number: order.number,
    status: order.status,
    paymentStatus: order.paymentStatus,
    isTest: order.isTest,
    isDemo: order.isDemo,
    createdAt: order.createdAt,
    carrier: order.carrier,
    trackingNumber: order.trackingNumber,
    city: order.address.city,
    items: order.items.map((i) => ({ name: i.name, colorwayName: i.colorwayName, size: i.size, qty: i.qty, image: i.image })),
    totalCents: order.totalCents,
    events: await getEvents(order.id),
  });
}
