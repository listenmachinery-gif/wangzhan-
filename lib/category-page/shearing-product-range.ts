const LEGACY_TITLE = "Five Machine Types. One Complete Shearing Range.";
const LEGACY_DESCRIPTION = "Explore ZYRON's complete range of sheet metal shearing machines, from manual and compact electric shears to advanced hydraulic cutting systems, designed for different materials, cutting capacities and production requirements.";

const MACHINE_MEDIA = [
  {
    name: "Hydraulic Guillotine Shearing Machine",
    model: "QC11K",
    image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-hero.webp",
    detailsLabel: "View Guillotine Shear",
  },
  {
    name: "Hydraulic Swing Beam Shearing Machine",
    model: "QC12Y",
    image: "/_optimized/products/shearing/product-range/hydraulic-swing-beam-shearing-machine.webp",
    detailsLabel: "View Swing Beam Shear",
  },
  {
    name: "Energy-Saving Electric Shearing Machine",
    model: "Q11G",
    image: "/_optimized/products/shearing/product-range/energy-saving-electric-shearing-machine.webp",
    detailsLabel: "View Energy-Saving Shear",
  },
  {
    name: "Small Electric Shearing Machine",
    model: "Q11G",
    image: "/_optimized/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.webp",
    detailsLabel: "View Small Electric Shear",
  },
  {
    name: "Foot Shearing Machine",
    model: "Q11",
    image: "/_optimized/products/shearing/product-range/foot-operated-sheet-metal-shear.webp",
    detailsLabel: "View Foot Shear",
  },
] as const;

export const SHEARING_PRODUCT_RANGE_HEADING = {
  title: "Explore Our Range of",
  highlight: "Sheet Metal Shearing Machines",
  description: "Compare five types of sheet metal shears, including manual foot-operated, compact electric, energy-saving electric, hydraulic swing beam and hydraulic guillotine machines. Select the right cutting technology based on material strength, sheet thickness, cutting length and production volume.",
  layout: "STACKED_GLASS" as const,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExactLegacyShearingRange(content: Record<string, unknown>) {
  const items = content.manualItems;
  return content.anchorId === "product-range"
    && content.title === LEGACY_TITLE
    && content.description === LEGACY_DESCRIPTION
    && content.layout === "SHOWCASE"
    && Array.isArray(items)
    && items.length === MACHINE_MEDIA.length
    && items.every((item, index) => isRecord(item) && item.name === MACHINE_MEDIA[index].name);
}

function withMachineMedia(items: unknown[]) {
  return items.map((item, index) => ({
    ...(item as Record<string, unknown>),
    model: MACHINE_MEDIA[index].model,
    image: MACHINE_MEDIA[index].image,
    detailsLabel: MACHINE_MEDIA[index].detailsLabel,
  }));
}

export function upgradeShearingProductRangeContent(raw: unknown): unknown {
  if (!isRecord(raw) || !isExactLegacyShearingRange(raw)) return raw;
  return {
    ...raw,
    ...SHEARING_PRODUCT_RANGE_HEADING,
    manualItems: withMachineMedia(raw.manualItems as unknown[]),
  };
}
