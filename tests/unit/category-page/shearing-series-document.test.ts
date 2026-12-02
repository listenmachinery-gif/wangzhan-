import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { pageDocumentSchema } from "@/lib/page-builder/schema";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Sheet metal cutting machines",
  description: "Industrial sheet metal cutting solutions.",
  heroImage: "/products/shearing/hydraulic-guillotine-shearing-machine-transparent.png",
  capability: "Sheet Metal Cutting",
};

const products: CategoryPageProduct[] = [
  ["foot-shear", "Foot Shearing Machine", "/products/shearing/foot-operated-shearing-machine-transparent.png"],
  ["compact-electric-shearing-machine", "Small Electric Shearing Machine", "/products/shearing/small-electric-shearing-machine-transparent.png"],
  ["energy-saving-electric-shearing-machine", "Energy-Saving Electric Shearing Machine", "/products/shearing/energy-saving-electric-shearing-machine-transparent.png"],
  ["hydraulic-swing-beam-shear", "Hydraulic Swing Beam Shearing Machine", "/products/shearing/hydraulic-swing-beam-shearing-machine-transparent.png"],
  ["hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine", "/products/shearing/hydraulic-guillotine-shearing-machine-transparent.png"],
].map(([slug, name, image]) => ({ id: `product-${slug}`, slug, name, image, summary: `${name} by ZYRON.` }));

describe("shearing series page document", () => {
  it("contains exactly the seven requested public modules and the sticky navigation", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const parsed = pageDocumentSchema.parse(document);

    expect(parsed.nodes.map((node) => node.type)).toEqual([
      "CATEGORY_HERO",
      "CATEGORY_STICKY_NAV",
      "CATEGORY_OVERVIEW",
      "CATEGORY_PRODUCT_SERIES",
      "CATEGORY_COMPARISON",
      "CATEGORY_ADVANTAGES",
      "CATEGORY_APPLICATIONS",
      "CATEGORY_SELECTION_GUIDE",
    ]);
    expect(parsed.nodes.filter((node) => node.type !== "CATEGORY_STICKY_NAV").map((node) => (node.content as Record<string, unknown>).navigationLabel)).toEqual([
      "Hero",
      "Overview",
      "Product Range",
      "Machine Comparison",
      "Engineering & Core Technical Advantages",
      "Industry Applications",
      "Selection Guide",
    ]);
  });

  it("keeps all five remaining shearing machines in the product range", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const productRange = document.nodes.find((node) => node.type === "CATEGORY_PRODUCT_SERIES");
    expect(productRange).toBeDefined();
    expect((productRange?.content as { manualItems: unknown[] }).manualItems).toHaveLength(5);
    expect((productRange?.content as { manualItems: Array<{ name: string }> }).manualItems.map((item) => item.name)).toEqual([
      "Hydraulic Guillotine Shearing Machine",
      "Hydraulic Swing Beam Shearing Machine",
      "Energy-Saving Electric Shearing Machine",
      "Small Electric Shearing Machine",
      "Foot Shearing Machine",
    ]);
    expect(productRange?.content).toMatchObject({
      eyebrow: "PRODUCT RANGE",
      title: "Five Machine Types.",
      highlight: "One Complete Shearing Range.",
      description: "Explore manual, electric and hydraulic sheet metal shearing solutions for different production requirements.",
      layout: "STACKED_GLASS",
    });
    expect((productRange?.content as { manualItems: Array<{ image: string; detailsLabel: string }> }).manualItems.map((item) => ({
      image: item.image,
      detailsLabel: item.detailsLabel,
    }))).toEqual([
      { image: "/products/shearing/hydraulic-guillotine-shearing-machine-hero.png", detailsLabel: "View Guillotine Shear" },
      { image: "/products/shearing/product-range/hydraulic-swing-beam-shearing-machine.png", detailsLabel: "View Swing Beam Shear" },
      { image: "/products/shearing/product-range/energy-saving-electric-shearing-machine.png", detailsLabel: "View Energy-Saving Shear" },
      { image: "/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.png", detailsLabel: "View Small Electric Shear" },
      { image: "/products/shearing/product-range/foot-operated-sheet-metal-shear.png", detailsLabel: "View Foot Shear" },
    ]);
  });
});
