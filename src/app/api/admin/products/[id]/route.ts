import { NextResponse } from "next/server";
import { productSchema } from "@/lib/product-schema";
import { deleteProduct, getProductById, saveProduct } from "@/lib/products";
import { requireAdminApi } from "@/lib/server-utils";

export const runtime = "nodejs";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const id = Number((await params).id);
  if (!await getProductById(id)) return NextResponse.json({ error: "Produkt nicht gefunden" }, { status: 404 });
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Ungültige Daten" }, { status: 400 });
  try {
    return NextResponse.json({ product: await saveProduct(parsed.data, id) });
  } catch (e) {
    if (String(e).includes("UNIQUE")) return NextResponse.json({ error: "Dieser Slug ist bereits vergeben." }, { status: 409 });
    throw e;
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  await deleteProduct(Number((await params).id));
  return NextResponse.json({ ok: true });
}
