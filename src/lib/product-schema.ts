import { z } from "zod";

const imagePath = z
  .string()
  .trim()
  .regex(/^\/(images|media)\/[A-Za-z0-9._\-\/]+$/, "Bildpfad muss mit /images/ oder /media/ beginnen");

export const productSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: nur Kleinbuchstaben, Zahlen und Bindestriche"),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000),
  priceCents: z.number().int().min(0).max(1_000_000),
  sizes: z.array(z.string().trim().min(1).max(10)).min(1, "Mindestens eine Größe"),
  sizesConfirmed: z.boolean(),
  details: z.array(z.string().trim().min(1).max(200)).max(20),
  printImage: imagePath.nullable(),
  pendingInfo: z.array(z.string().trim().min(1).max(300)).max(30),
  active: z.boolean(),
  sort: z.number().int().min(0).max(10000),
  colorways: z
    .array(
      z.object({
        key: z.string().trim().regex(/^[a-z0-9-]{1,40}$/, "Colorway-Schlüssel: Kleinbuchstaben, Zahlen, Bindestriche"),
        name: z.string().trim().min(1).max(60),
        hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Farbe als Hex, z. B. #86B8E4"),
        active: z.boolean(),
        images: z.array(z.object({ src: imagePath, alt: z.string().trim().max(200) })).max(20),
      }),
    )
    .min(1, "Mindestens ein Colorway"),
});
