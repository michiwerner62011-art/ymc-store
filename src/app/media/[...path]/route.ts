import { readUpload } from "@/lib/uploads";

export const runtime = "nodejs";

const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  // Nur flache, harmlose Dateinamen – kein Pfad-Traversal möglich
  if (parts.length !== 1 || !/^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(parts[0])) return new Response("Not found", { status: 404 });
  const data = await readUpload(parts[0]);
  if (!data) return new Response("Not found", { status: 404 });
  const ext = parts[0].split(".").pop()!.toLowerCase();
  return new Response(data as BodyInit, {
    headers: { "Content-Type": MIME[ext], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
