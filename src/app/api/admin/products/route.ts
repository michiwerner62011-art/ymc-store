import { NextResponse } from "next/server";
import { productSchema } from "@/lib/product-schema";
import { saveProduct } from "@/lib/products";
import { requireAdminApi } from "@/lib/server-utils";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Ungültige Daten" }, { status: 400 });
  try {
    const p = await saveProduct(parsed.data);
    return NextResponse.json({ product: p });
  } catch (e) {
    if (String(e).includes("UNIQUE")) return NextResponse.json({ error: "Dieser Slug ist bereits vergeben." }, { status: 409 });
    throw e;
  }
}
