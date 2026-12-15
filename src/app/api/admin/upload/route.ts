import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { saveUpload } from "@/lib/uploads";
import { requireAdminApi } from "@/lib/server-utils";

export const runtime = "nodejs";

const TYPES: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { ext: "png", magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
};

export async function POST(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Keine Datei übermittelt" }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "Die Datei ist größer als 8 MB." }, { status: 413 });
  const t = TYPES[file.type];
  const buf = Buffer.from(await file.arrayBuffer());
  if (!t || !t.magic(buf)) return NextResponse.json({ error: "Nur JPG, PNG oder WebP sind erlaubt." }, { status: 415 });
  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${t.ext}`;
  await saveUpload(name, buf, file.type);
  return NextResponse.json({ src: `/media/${name}` });
}
