import { describe, expect, it } from "vitest";

import { productCategories, products as catalogueProducts } from "@/data/products";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { pageDocumentSchema } from "@/lib/page-builder/schema";

const upgradedSlugs = [
  "bending-machines",
  "laser-cutting-machines",
  "plate-rolling-machines",
  "press-machines",
  "rectangular-duct-production",
  "round-duct-production",
  "shredders",
] as const;

const expectedTypes = [
  "CATEGORY_HERO",
  "CATEGORY_STICKY_NAV",
  "CATEGORY_OVERVIEW",
  "CATEGORY_PRODUCT_SERIES",
  "CATEGORY_COMPARISON",
  "CATEGORY_SHEARING_SELECTOR",
  "CATEGORY_CORE_COMPONENT_SHOWCASE",
  "CATEGORY_FAQ",
  "CATEGORY_APPLICATIONS",
  "CATEGORY_INQUIRY",
];

function context(slug: (typeof upgradedSlugs)[number]) {
  const category = productCategories.find((item) => item.id === slug)!;
  const products = catalogueProducts
    .filter((product) => product.categoryId === slug)
    .map((product) => ({
      id: product.id,
      slug: product.id,
      name: product.name,
      summary: product.tagline,
      image: product.image,
    }));
  return {
    category: {
      id: category.id,
      slug: category.id,
      name: category.name,
      summary: category.summary,
      description: category.description,
      heroImage: category.heroImage,
      capability: category.capability,
    },
    products,
  };
}

describe("unified product category page documents", () => {
  it.each(upgradedSlugs)("uses the Shearing page module structure for %s", (slug) => {
    const { category, products } = context(slug);
    const document = pageDocumentSchema.parse(createDefaultCategoryPageDocument(category, products));

    expect(document.nodes.map((node) => node.type)).toEqual(expectedTypes);
    expect(document.nodes.map((node) => (node.content as { anchorId: string }).anchorId)).toEqual([
      "hero",
      "section-navigation",
      "overview",
      "product-range",
      "machine-comparison",
      "machine-selector",
      "core-components",
      "faq",
      "industry-applications",
      "get-a-quote",
    ]);
  });

  it.each(upgradedSlugs)("uses independently editable category content for %s", (slug) => {
    const { category, products } = context(slug);
    const document = createDefaultCategoryPageDocument(category, products);
    const byType = new Map(document.nodes.map((node) => [node.type, node.content as Record<string, unknown>]));

    expect(byType.get("CATEGORY_HERO")).toMatchObject({ layout: "MACHINE_SHOWCASE", image: category.heroImage });
    expect(byType.get("CATEGORY_OVERVIEW")).toMatchObject({
      layout: "SHEARING_DIAGRAM",
      image: slug === "bending-machines"
        ? "/products/bending/overview/press-brake-vs-sheet-metal-folding-machine.png"
        : slug === "laser-cutting-machines"
          ? "/products/laser/overview/fiber-laser-cutting-principle.png"
        : category.heroImage,
    });
    expect(byType.get("CATEGORY_PRODUCT_SERIES")).toMatchObject({ layout: slug === "laser-cutting-machines" ? "LASER_EDITORIAL" : "STACKED_GLASS", sourceMode: "MANUAL" });
    expect((byType.get("CATEGORY_PRODUCT_SERIES")?.manualItems as unknown[]).length).toBe(products.length);
    expect(byType.get("CATEGORY_COMPARISON")).toMatchObject({ layout: "SHEARING_MATRIX", ctaHref: "#machine-selector" });
    expect(byType.get("CATEGORY_SHEARING_SELECTOR")?.navigationLabel).toBe(
      slug === "bending-machines" ? "Bending Force Calculator" : "Smart Machine Selector",
    );
    expect(byType.get("CATEGORY_CORE_COMPONENT_SHOWCASE")?.image).toBe(category.heroImage);
    expect(byType.get("CATEGORY_APPLICATIONS")).toMatchObject({ layout: "PHOTO_GRID" });
    expect(byType.get("CATEGORY_INQUIRY")?.fallbackHref).toBe(`/contact?category=${slug}`);
  });

  it("keeps each category document isolated", () => {
    const bending = context("bending-machines");
    const laser = context("laser-cutting-machines");
    const bendingDocument = createDefaultCategoryPageDocument(bending.category, bending.products);
    const laserDocument = createDefaultCategoryPageDocument(laser.category, laser.products);

    const bendingHero = bendingDocument.nodes[0].content as Record<string, unknown>;
    const laserHero = laserDocument.nodes[0].content as Record<string, unknown>;
    expect(bendingHero.image).toBe(bending.category.heroImage);
    expect(laserHero.image).toBe(laser.category.heroImage);
    expect(bendingHero.title).not.toBe(laserHero.title);
  });
});
