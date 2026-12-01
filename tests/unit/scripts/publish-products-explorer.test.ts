import { describe, expect, it } from "vitest";

import { DEFAULT_PRODUCT_EXPLORER_CONTENT } from "@/lib/product-explorer/config";
import { DEFAULT_PRODUCT_SEARCH_CONTENT } from "@/lib/product-search/config";
import { DEFAULT_FEATURED_MACHINES_CONTENT } from "@/lib/featured-machines/config";
import { DEFAULT_PRODUCT_APPLICATIONS_CONTENT } from "@/lib/product-applications/config";
import { DEFAULT_PRODUCTION_SOLUTIONS_CONTENT } from "@/lib/production-solutions/config";
import { DEFAULT_ENGINEERING_SUPPORT_CONTENT } from "@/lib/engineering-support/config";
import { DEFAULT_PRODUCT_INQUIRY_CONTENT } from "@/lib/product-inquiry/config";
import { buildProductsExplorerDocument } from "@/scripts/publish-products-explorer";

const categories = [
  ["id-1", "shearing-machines"],
  ["id-2", "bending-machines"],
  ["id-3", "laser-cutting-machines"],
  ["id-4", "plate-rolling-machines"],
  ["id-5", "press-machines"],
  ["id-6", "rectangular-duct-production"],
  ["id-7", "round-duct-production"],
  ["id-8", "shredders"],
].map(([id, slug], position) => ({ id, slug, name: slug, position }));

describe("Products explorer production publisher", () => {
  it("maps all eight fixed slots to real ids and removes modules not rendered by the Products page", () => {
    const document = buildProductsExplorerDocument(categories, {
      schemaVersion: 1,
      nodes: [{ id: "after-copy", type: "PARAGRAPH", placement: "AFTER_LEGACY", content: { text: "Keep me" } }],
    });

    expect(document.renderMode).toBe("REPLACE_LEGACY");
    expect(document.nodes).toHaveLength(8);
    expect(document.nodes[0]).toMatchObject({ id: "products-interactive-explorer", type: "PRODUCT_EXPLORER", placement: "REPLACE_LEGACY" });
    expect((document.nodes[0].content as { categories: Array<{ categoryId: string }> }).categories.map((item) => item.categoryId)).toEqual([
      "id-1", "id-2", "id-3", "id-4", "id-5", "id-6", "id-7", "id-8",
    ]);
    expect(document.nodes[1]).toMatchObject({ id: "products-premium-search", type: "PRODUCT_SEARCH", placement: "REPLACE_LEGACY" });
    expect(document.nodes[2]).toMatchObject({ id: "product-selection-center", type: "PRODUCT_SELECTION_CENTER", placement: "REPLACE_LEGACY" });
    expect(document.nodes[3]).toMatchObject({ id: "products-featured-machines", type: "FEATURED_MACHINES", placement: "REPLACE_LEGACY" });
    expect(document.nodes[3].content).toEqual(DEFAULT_FEATURED_MACHINES_CONTENT);
    expect(document.nodes[4]).toMatchObject({ id: "products-applications", type: "PRODUCT_APPLICATIONS", placement: "REPLACE_LEGACY" });
    expect(document.nodes[4].content).toEqual(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);
    expect(document.nodes[5]).toMatchObject({ id: "products-production-solutions", type: "PRODUCT_PRODUCTION_SOLUTIONS", placement: "REPLACE_LEGACY" });
    expect(document.nodes[5].content).toEqual(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    expect(document.nodes[6]).toMatchObject({ id: "products-engineering-support", type: "PRODUCT_ENGINEERING_SUPPORT", placement: "REPLACE_LEGACY" });
    expect(document.nodes[6].content).toEqual(DEFAULT_ENGINEERING_SUPPORT_CONTENT);
    expect(document.nodes[7]).toMatchObject({ id: "products-inquiry", type: "PRODUCT_INQUIRY", placement: "REPLACE_LEGACY" });
    expect(document.nodes[7].content).toEqual(DEFAULT_PRODUCT_INQUIRY_CONTENT);
    expect(document.nodes.some((node) => node.id === "after-copy")).toBe(false);
  });

  it("refuses publication when any required real category is missing", () => {
    expect(() => buildProductsExplorerDocument(categories.slice(0, 7), { schemaVersion: 1, nodes: [] })).toThrow(/Missing required product category: shredders/);
  });

  it("preserves manually edited product cards and their layout when rebuilding category mappings", () => {
    const productCardOverrides = [{
      productId: "product-1",
      title: "Custom card title",
      summary: "Custom card summary",
      image: "/api/media/custom-card",
      imageAlt: "Custom card Alt text",
    }];
    const productCardLayouts = [{
      categoryKey: "bending" as const,
      orderedProductIds: ["product-2", "product-1"],
      hiddenProductIds: ["product-3"],
    }];
    const document = buildProductsExplorerDocument(categories, {
      schemaVersion: 1,
      nodes: [{
        id: "existing-products-explorer",
        type: "PRODUCT_EXPLORER",
        placement: "REPLACE_LEGACY",
        content: { ...DEFAULT_PRODUCT_EXPLORER_CONTENT, productCardOverrides, productCardLayouts },
      }],
    });

    expect((document.nodes[0].content as { productCardOverrides: unknown }).productCardOverrides).toEqual(productCardOverrides);
    expect((document.nodes[0].content as { productCardLayouts: unknown }).productCardLayouts).toEqual(productCardLayouts);
  });

  it("migrates the preserved premium search typography to the homepage type scale", () => {
    const document = buildProductsExplorerDocument(categories, {
      schemaVersion: 1,
      nodes: [{
        id: "products-premium-search",
        type: "PRODUCT_SEARCH",
        placement: "REPLACE_LEGACY",
        content: { ...DEFAULT_PRODUCT_SEARCH_CONTENT, typography: { ...DEFAULT_PRODUCT_SEARCH_CONTENT.typography, titleSize: 68, eyebrowSize: 19, descriptionSize: 23 } },
      }],
    });
    expect(document.nodes[1].content).toMatchObject({ typography: { titleSize: 52, eyebrowSize: 14, descriptionSize: 16 } });
  });

  it("preserves an existing Featured Machines draft instead of replacing editor changes", () => {
    const existingFeatured = {
      ...DEFAULT_FEATURED_MACHINES_CONTENT,
      title: "Editor controlled featured title",
      backgroundImage: "/api/media/featured-background",
      machines: DEFAULT_FEATURED_MACHINES_CONTENT.machines.map((machine, index) => index === 1
        ? { ...machine, mobileImage: "/api/media/featured-mobile" }
        : machine),
    };
    const document = buildProductsExplorerDocument(categories, {
      schemaVersion: 1,
      nodes: [{
        id: "custom-featured-machines",
        type: "FEATURED_MACHINES",
        placement: "REPLACE_LEGACY",
        content: existingFeatured,
      }],
    });

    expect(document.nodes[3]).toMatchObject({ id: "custom-featured-machines", content: existingFeatured });
  });

  it("preserves an existing Applications draft instead of replacing editor changes", () => {
    const existingApplications = {
      ...DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
      title: "Editor controlled applications title",
      cards: DEFAULT_PRODUCT_APPLICATIONS_CONTENT.cards.map((card, index) => index === 0
        ? { ...card, image: "/api/media/custom-application", title: "Custom application" }
        : card),
    };
    const document = buildProductsExplorerDocument(categories, {
      schemaVersion: 1,
      nodes: [{
        id: "custom-products-applications",
        type: "PRODUCT_APPLICATIONS",
        placement: "REPLACE_LEGACY",
        content: existingApplications,
      }],
    });

    expect(document.nodes[4]).toMatchObject({ id: "custom-products-applications", content: existingApplications });
  });

  it("preserves an existing Production Solutions draft instead of replacing editor changes", () => {
    const existingSolutions = {
      ...DEFAULT_PRODUCTION_SOLUTIONS_CONTENT,
      title: "Editor controlled production solutions title",
      solutions: DEFAULT_PRODUCTION_SOLUTIONS_CONTENT.solutions.map((solution, index) => index === 0
        ? { ...solution, image: "/api/media/custom-production-line", title: "Custom shearing line" }
        : solution),
    };
    const document = buildProductsExplorerDocument(categories, {
      schemaVersion: 1,
      nodes: [{
        id: "custom-production-solutions",
        type: "PRODUCT_PRODUCTION_SOLUTIONS" as never,
        placement: "REPLACE_LEGACY",
        content: existingSolutions,
      }],
    });

    expect(document.nodes[5]).toMatchObject({ id: "custom-production-solutions", content: existingSolutions });
  });
});
