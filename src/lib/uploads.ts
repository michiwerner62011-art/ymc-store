import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "./db";

/**
 * Speicher für hochgeladene Bilder:
 *  - Netlify: Netlify Blobs (dauerhaft, deploy-übergreifend)
 *  - lokal/eigener Server: Ordner DATA_DIR/uploads
 */
const onNetlify = () => !!(process.env.NETLIFY_BLOBS_CONTEXT || process.env.NETLIFY_DB_URL || process.env.UPLOAD_STORAGE === "blobs");

async function store() {
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: "ymc-uploads", consistency: "strong" });
}

export async function saveUpload(name: string, data: Buffer, contentType: string) {
  if (onNetlify()) {
    const s = await store();
    await s.set(name, new Blob([new Uint8Array(data)], { type: contentType }), { metadata: { contentType } });
    return;
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), data);
}

export async function readUpload(name: string): Promise<Uint8Array | null> {
  if (onNetlify()) {
    const s = await store();
    const buf = await s.get(name, { type: "arrayBuffer" });
    return buf ? new Uint8Array(buf) : null;
  }
  try {
    return new Uint8Array(await fs.readFile(path.join(UPLOAD_DIR, name)));
  } catch {
    return null;
  }
}
