/**
 * URL-Schema im Stil von StockX: jede Variante hat eine eigene, sprechende Adresse
 * direkt unter der Domain, z. B. https://youngmoneychaser.com/ymc-cloud-logo-tee-sky-blue
 */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function productPath(productSlug: string, colorwayName: string): string {
  return `/ymc-${productSlug}-${slugify(colorwayName)}`;
}
