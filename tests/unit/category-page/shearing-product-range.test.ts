import { describe, expect, it } from "vitest";

import { categoryProductSeriesContentSchema } from "@/lib/category-page/schemas";
import { upgradeShearingProductRangeContent } from "@/lib/category-page/shearing-product-range";

const legacyItems = [
  ["hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine", "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp"],
  ["hydraulic-swing-beam-shear", "Hydraulic Swing Beam Shearing Machine", "/_optimized/products/shearing/hydraulic-swing-beam-shearing-machine-transparent.webp"],
  ["energy-saving-electric-shear", "Energy-Saving Electric Shearing Machine", "/_optimized/products/shearing/energy-saving-electric-shearing-machine-transparent.webp"],
  ["compact-electric-shearing-machine", "Small Electric Shearing Machine", "/_optimized/products/shearing/small-electric-shearing-machine-transparent.webp"],
  ["foot-shear", "Foot Shearing Machine", "/_optimized/products/shearing/foot-operated-shearing-machine-transparent.webp"],
].map(([slug, name, image]) => ({
  id: `shearing-${slug}`,
  productId: "",
  label: "Positioning",
  name,
  subtitle: "Positioning",
  description: `${name} description`,
  image,
  imageAlt: `${name} by ZYRON`,
  videoUrl: "",
  highlights: ["Highlight"],
  href: `/products/${slug}`,
}));

const legacyRange = {
  enabled: true,
  anchorId: "product-range",
  navigationLabel: "Product Range",
  showInNavigation: true,
  eyebrow: "PRODUCT RANGE",
  title: "Five Machine Types. One Complete Shearing Range.",
  description: "Explore ZYRON's complete range of sheet metal shearing machines, from manual and compact electric shears to advanced hydraulic cutting systems, designed for different materials, cutting capacities and production requirements.",
  sourceMode: "MANUAL",
  manualItems: legacyItems,
  quoteLabel: "Request a Quote",
  detailsLabel: "View Machine",
  layout: "SHOWCASE",
};

describe("shearing product range content", () => {
  it("upgrades only the exact legacy Shearing range to the editable glass design", () => {
    const upgraded = categoryProductSeriesContentSchema.parse(
      upgradeShearingProductRangeContent(legacyRange),
    );

    expect(upgraded.layout).toBe("STACKED_GLASS");
    expect(upgraded.title).toBe("Explore Our Range of");
    expect(upgraded.highlight).toBe("Sheet Metal Shearing Machines");
    expect(upgraded.description).toBe("Compare five types of sheet metal shears, including manual foot-operated, compact electric, energy-saving electric, hydraulic swing beam and hydraulic guillotine machines. Select the right cutting technology based on material strength, sheet thickness, cutting length and production volume.");
    expect(upgraded.manualItems).toHaveLength(5);
    expect(upgraded.manualItems[0]).toMatchObject({
      image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-hero.webp",
      detailsLabel: "View Guillotine Shear",
      model: "QC11K",
    });
    expect(upgraded.manualItems[4]).toMatchObject({
      image: "/_optimized/products/shearing/product-range/foot-operated-sheet-metal-shear.webp",
      detailsLabel: "View Foot Shear",
      model: "Q11",
    });
  });

  it("preserves intentionally edited and non-Shearing ranges", () => {
    const edited = { ...legacyRange, title: "Editor-authored range" };
    const otherCategory = { ...legacyRange, anchorId: "bending-range" };

    expect(upgradeShearingProductRangeContent(edited)).toEqual(edited);
    expect(upgradeShearingProductRangeContent(otherCategory)).toEqual(otherCategory);
  });
});
