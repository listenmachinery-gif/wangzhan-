import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import {
  CATEGORY_PAGE_COMPONENT_TYPES,
  categoryPageContentSchemas,
} from "@/lib/category-page/schemas";
import { getComponentDefinition } from "@/lib/page-builder/registry";
import { pageDocumentSchema } from "@/lib/page-builder/schema";
import { parsePageDocument } from "@/lib/services/page-service";

const category = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machine Series",
  summary: "Sheet cutting machinery.",
  description: "ZYRON shearing machines for controlled straight cutting.",
  heroImage: "/products/series-heroes/shearing-machine-series.png",
  capability: "Sheet cutting and blanking",
};

const products = [
  {
    id: "product-foot-shear",
    slug: "foot-operated-shearing-machine",
    name: "Foot Shearing Machine",
    summary: "Manual cutting for light-gauge sheet.",
    image: "/products/catalog/foot-operated-shearing-machine.png",
  },
];

describe("category page contracts", () => {
  it("registers and validates all category module types", () => {
    expect(CATEGORY_PAGE_COMPONENT_TYPES).toHaveLength(14);

    for (const type of CATEGORY_PAGE_COMPONENT_TYPES) {
      expect(categoryPageContentSchemas[type]).toBeDefined();
      expect(getComponentDefinition(type)?.contentSchema).toBe(
        categoryPageContentSchemas[type],
      );
    }
  });

  it("creates a valid default document with unique IDs and anchors", () => {
    const document = createDefaultCategoryPageDocument(category, products);

    expect(() => pageDocumentSchema.parse(document)).not.toThrow();
    expect(() => parsePageDocument(document)).not.toThrow();
    expect(document.renderMode).toBe("REPLACE_LEGACY");
    expect(document.nodes).toHaveLength(9);
    expect(new Set(document.nodes.map((node) => node.id)).size).toBe(9);

    const anchors = document.nodes.map((node) => {
      const content = node.content as { anchorId: string };
      return content.anchorId;
    });
    expect(new Set(anchors).size).toBe(9);
    expect(anchors).toEqual([
      "hero",
      "section-navigation",
      "overview",
      "product-range",
      "machine-comparison",
      "machine-selector",
      "engineering",
      "industry-applications",
      "selection-guide",
    ]);
  });

  it("uses category-specific content instead of name substitution", () => {
    const shearing = createDefaultCategoryPageDocument(category, products);
    const bending = createDefaultCategoryPageDocument(
      {
        ...category,
        id: "category-bending",
        slug: "bending-machines",
        name: "Bending Machine Series",
        description: "ZYRON bending systems for controlled forming.",
        heroImage: "/products/series-heroes/bending-machine-series.png",
        capability: "Sheet forming and bending",
      },
      [],
    );

    const shearingSelection = shearing.nodes.find(
      (node) => node.type === "CATEGORY_SELECTION_GUIDE",
    )?.content as { factors: Array<{ title: string }> };
    const bendingSelection = bending.nodes.find(
      (node) => node.type === "CATEGORY_SELECTION_GUIDE",
    )?.content as { factors: Array<{ title: string }> };

    expect(shearingSelection.factors.map((factor) => factor.title)).toContain(
      "Cutting Length",
    );
    expect(bendingSelection.factors.map((factor) => factor.title)).toContain(
      "Bending tonnage",
    );
    expect(bendingSelection.factors).not.toEqual(shearingSelection.factors);
  });

  it("rejects executable markup, unsafe links and duplicate node IDs", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const unsafeMarkup = structuredClone(document);
    (unsafeMarkup.nodes[0].content as { description: string }).description =
      "<script>alert(1)</script>";
    expect(() => parsePageDocument(unsafeMarkup)).toThrow();

    const unsafeLink = structuredClone(document);
    const productSeries = unsafeLink.nodes.find(
      (node) => node.type === "CATEGORY_PRODUCT_SERIES",
    );
    const items = (productSeries?.content as {
      manualItems: Array<{ href: string }>;
    }).manualItems;
    items[0].href = "javascript:alert(1)";
    expect(() => parsePageDocument(unsafeLink)).toThrow();

    const duplicate = structuredClone(document);
    duplicate.nodes[1].id = duplicate.nodes[0].id;
    expect(() => parsePageDocument(duplicate)).toThrow(/Duplicate page node id/);
  });
});
