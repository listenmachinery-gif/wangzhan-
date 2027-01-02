// Exact product identities. Historical slugs are verified against the old catalogue.
export const retiredProducts = [
  { slug: "four-column-hydraulic-press", name: "Four-Column Hydraulic Press", category: "press-machines", legacySlugs: [] },
  { slug: "exchange-table-fiber-laser-cutting-machine", name: "Exchange-Table Fiber Laser Cutting Machine", category: "laser-cutting-machines", legacySlugs: [] },
  { slug: "reel-shear-beading-machine", name: "Reel Shear Beading Machine", category: "shearing-machines", legacySlugs: ["slitting-and-beading-machine", "roller-shear-beading-machine"] },
] as const;

export const retiredProductSlugs: readonly string[] = retiredProducts.flatMap(item => [item.slug, ...item.legacySlugs]);
export const retiredProductPaths = retiredProductSlugs.map(slug => `/products/${slug}`);
