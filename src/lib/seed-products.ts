import type { Product } from "./types";

/**
 * Startdaten, abgeleitet aus den hochgeladenen Fotos:
 * Ein Design (Wolken-Graffiti „YMC“, nur Frontprint) in drei Colorways.
 * Produktname, Größen und Material sind NICHT bekannt und als vorläufig markiert.
 */
export const SEED_PRODUCTS: Omit<Product, "id" | "createdAt">[] = [
  {
    slug: "cloud-logo-tee",
    name: "Cloud Logo Tee",
    description:
      "Das YMC-Logo als Wolken-Graffiti, groß auf der Brust gedruckt. Die Rückseite bleibt bewusst clean.",
    priceCents: 2500,
    sizes: ["S", "M", "L", "XL"],
    sizesConfirmed: false,
    details: ["Baumwoll-T-Shirt im Streetwear-Schnitt", "Frontprint: YMC Cloud Graffiti", "Rückseite ohne Print", "Grammatur und Pflegehinweise werden ergänzt"],
    printImage: "/images/ymc-print.png",
    pendingInfo: [
      "Endgültiger Produktname („Cloud Logo Tee“ ist ein Arbeitstitel)",
      "Verfügbare Größen bestätigen (aktuell vorläufig S–XL) und Maßtabelle ergänzen",
      "Grammatur, genaue Materialzusammensetzung und Pflegehinweise",
      "Studio-Produktbilder sind digitale Darstellungen mit Originalprint – durch echte Studiofotos ersetzen, sobald vorhanden",
      "Colorway Black: Auf einem Foto ist ein Shirt mit Fremdmarken-Logo zu sehen – bestätigen, dass der verkaufte Rohling kein fremdes Logo trägt",
    ],
    active: true,
    sort: 1,
    colorways: [
      {
        key: "sky",
        name: "Sky Blue",
        hex: "#86B8E4",
        active: true,
        images: [
          { src: "/images/product-sky.jpg", alt: "Cloud Logo Tee in Sky Blue, Frontansicht mit YMC Cloud Print" },
          { src: "/images/flat-sky.jpg", alt: "Cloud Logo Tee in Sky Blue, flach liegend auf einer schwarzen Motorhaube" },
          { src: "/images/model-sky-gate.jpg", alt: "Model trägt das Cloud Logo Tee in Sky Blue vor einem Tor" },
          { src: "/images/night-sky.jpg", alt: "Cloud Logo Tee in Sky Blue, nachts hochgehalten" },
          { src: "/images/model-sky-fence.jpg", alt: "Model im Cloud Logo Tee in Sky Blue vor einem Wellblechzaun" },
          { src: "/images/hood-both.jpg", alt: "Sky Blue und White nebeneinander auf einer Motorhaube" },
        ],
      },
      {
        key: "white",
        name: "White",
        hex: "#F2F3F5",
        active: true,
        images: [
          { src: "/images/product-white.jpg", alt: "Cloud Logo Tee in White, Frontansicht mit YMC Cloud Print" },
          { src: "/images/flat-white.jpg", alt: "Cloud Logo Tee in White, flach liegend auf einer schwarzen Motorhaube" },
          { src: "/images/night-white.jpg", alt: "Cloud Logo Tee in White, nachts hochgehalten" },
          { src: "/images/hood-both.jpg", alt: "White und Sky Blue nebeneinander auf einer Motorhaube" },
          { src: "/images/hero-bmw-tall.jpg", alt: "Cloud Logo Tee in White auf der Motorhaube, links und rechts zwei Models" },
        ],
      },
      {
        key: "black",
        name: "Black",
        hex: "#17181B",
        active: true,
        images: [
          { src: "/images/product-black.jpg", alt: "Cloud Logo Tee in Black, Frontansicht mit YMC Cloud Print" },
          { src: "/images/bmw-black-worn.jpg", alt: "Cloud Logo Tee in Black, getragen vor einer Hauswand" },
          { src: "/images/night-black.jpg", alt: "Model mit Sturmhaube trägt das Cloud Logo Tee in Black" },
          { src: "/images/hero-bmw-tall.jpg", alt: "Black, White und Sky Blue zusammen vor einem schwarzen Auto" },
        ],
      },
    ],
  },
];
