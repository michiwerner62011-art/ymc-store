// Build the public gallery from the versioned photo sets in this directory.
// Only change Netlify's disposable build checkout, never a developer's working tree.
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";

if (process.env.NETLIFY === "true" && (process.env.CI === "true" || process.env.DEPLOY_ID) && process.env.NETLIFY_LOCAL !== "true") {
  const folder = new URL("../public/images/", import.meta.url);
  const gallery = {
    studio: ["product-black", "product-sky", "product-white"],
    details: ["flat-sky", "flat-white"],
    lookbook: ["night-sky", "hood-both"],
  };
  const photos = new Map();
  for (const [group, names] of Object.entries(gallery)) {
    const file = new URL(`./photos-${group}.json`, import.meta.url);
    const set = JSON.parse(readFileSync(file, "utf8"));
    for (const name of names) {
      const key = name + ".jpg";
      const jpeg = Buffer.from(set[key].join(""), "base64");
      if (jpeg.readUInt16BE(0) !== 0xffd8 || jpeg.readUInt16BE(jpeg.length - 2) !== 0xffd9) {
        throw new Error("Invalid JPEG: " + key);
      }
      photos.set(key, jpeg);
    }
  }
  for (const [filename, jpeg] of photos) {
    writeFileSync(new URL(filename, folder), jpeg);
    console.log("Published image:", filename, createHash("sha256").update(jpeg).digest("hex").slice(0, 12));
  }
  // Old links must no longer serve the withdrawn photos on the current site.
  for (const name of ["bmw-black-worn", "hero-bmw-tall", "hero-bmw-wide", "model-sky-gate",
    "model-sky-fence", "night-black", "night-duo", "night-white"]) {
    rmSync(new URL(name + ".jpg", folder), { force: true });
  }
}
