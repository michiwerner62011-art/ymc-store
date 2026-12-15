import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderById, updateFulfilment } from "@/lib/orders";
import { requireAdminApi } from "@/lib/server-utils";
import { ORDER_STATUSES } from "@/lib/types";

export const runtime = "nodejs";

const schema = z.object({
  status: z.enum([...ORDER_STATUSES, "canceled"]).optional(),
  note: z.string().trim().max(300).optional().nullable(),
  carrier: z.string().trim().max(60).optional().nullable(),
  trackingNumber: z.string().trim().max(80).optional().nullable(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const id = Number((await params).id);
  const order = await getOrderById(id);
  if (!order) return NextResponse.json({ error: "Bestellung nicht gefunden" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ungültige Daten" }, { status: 400 });
  if (parsed.data.status && order.paymentStatus !== "paid" && !order.isTest && parsed.data.status !== "canceled") {
    return NextResponse.json({ error: "Diese Bestellung ist noch nicht bezahlt. Der Versandstatus kann erst nach Zahlungseingang geändert werden." }, { status: 409 });
  }
  await updateFulfilment(id, {
    status: parsed.data.status,
    note: parsed.data.note || null,
    carrier: parsed.data.carrier === undefined ? undefined : parsed.data.carrier || null,
    trackingNumber: parsed.data.trackingNumber === undefined ? undefined : parsed.data.trackingNumber || null,
  });
  return NextResponse.json({ order: await getOrderById(id) });
}
