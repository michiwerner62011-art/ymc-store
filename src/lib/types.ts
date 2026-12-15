export type ProductImage = { src: string; alt: string };

export type Colorway = {
  key: string; // URL-sicherer Schlüssel, z. B. "sky"
  name: string; // Anzeigename, z. B. "Sky Blue"
  hex: string; // Stofffarbe für Swatch und 3D-Visualisierung
  images: ProductImage[]; // echte Fotos, erstes Bild = Kartenbild
  active: boolean;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  sizes: string[];
  /** false = Größen sind vorläufig und müssen vom Inhaber bestätigt werden */
  sizesConfirmed: boolean;
  details: string[];
  colorways: Colorway[];
  /** Pfad zur freigestellten Print-Datei für die 3D-Ansicht (nur Frontprint) */
  printImage: string | null;
  /** Interne Liste fehlender Angaben – nur im Admin sichtbar */
  pendingInfo: string[];
  active: boolean;
  sort: number;
  createdAt: string;
};

export type CartLine = {
  productId: number;
  slug: string;
  name: string;
  colorway: string;
  colorwayName: string;
  size: string;
  qty: number;
  unitPriceCents: number;
  image: string;
};

export const ORDER_STATUSES = [
  "received",
  "processing",
  "shipped",
  "in_transit",
  "out_for_delivery",
  "delivered",
] as const;
export type FulfilmentStatus = (typeof ORDER_STATUSES)[number] | "pending_payment" | "canceled";

export const STATUS_LABELS: Record<FulfilmentStatus, string> = {
  pending_payment: "Zahlung ausstehend",
  received: "Order Received",
  processing: "Processing",
  shipped: "Shipped",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  canceled: "Storniert",
};

export type PaymentStatus = "pending" | "paid" | "failed" | "expired" | "test_unpaid";

export type OrderItem = {
  productId: number;
  name: string;
  colorway: string;
  colorwayName: string;
  size: string;
  qty: number;
  unitPriceCents: number;
  image: string;
};

export type Address = {
  firstName: string;
  lastName: string;
  street: string;
  addressLine2?: string;
  postalCode: string;
  city: string;
  country: string;
};

export type Order = {
  id: number;
  number: string;
  email: string;
  phone: string | null;
  status: FulfilmentStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  shippingMethod: string;
  items: OrderItem[];
  address: Address;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  stripeSessionId: string | null;
  carrier: string | null;
  trackingNumber: string | null;
  isTest: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OrderEvent = { status: FulfilmentStatus; note: string | null; createdAt: string };
