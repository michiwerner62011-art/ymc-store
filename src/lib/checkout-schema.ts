import { z } from "zod";
import { SHOP } from "./shop-config";

const text = (max: number) => z.string().trim().min(1, "Pflichtfeld").max(max);

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        colorway: z.string().min(1).max(40),
        size: z.string().min(1).max(10),
        qty: z.number().int().min(1).max(SHOP.maxQtyPerLine),
      }),
    )
    .min(1, "Der Warenkorb ist leer")
    .max(30),
  contact: z.object({
    email: z.string().trim().email("Bitte gib eine gültige E-Mail-Adresse ein").max(200),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
  }),
  address: z.object({
    firstName: text(80),
    lastName: text(80),
    street: text(160),
    addressLine2: z.string().trim().max(160).optional().or(z.literal("")),
    postalCode: z.string().trim().regex(/^[0-9A-Za-z \-]{3,10}$/, "Bitte gib eine gültige Postleitzahl ein"),
    city: text(100),
    country: z.enum(SHOP.shippingCountries.map((c) => c.code) as [string, ...string[]]),
  }),
  shippingMethod: z.enum(SHOP.shippingMethods.map((m) => m.id) as [string, ...string[]]),
  paymentMethod: z.enum(SHOP.paymentMethods.map((m) => m.id) as [string, ...string[]]),
  acceptTerms: z.literal(true, { message: "Bitte bestätige die AGB und die Widerrufsbelehrung" }),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
