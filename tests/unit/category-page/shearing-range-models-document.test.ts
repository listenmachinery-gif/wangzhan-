import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { ensureShearingRangeModelsAndSelectorLink } from "@/lib/category-page/shearing-range-models-document";
import type { CategoryPageCategory } from "@/lib/category-page/types";
import { pageDocumentSchema } from "@/lib/page-builder/schema";

const category: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Sheet metal cutting machines",
  description: "Industrial sheet metal cutting solutions.",
  heroImage: "",
  capability: "Sheet Metal Cutting",
};

describe("ensureShearingRangeModelsAndSelectorLink", () => {
  it("adds only the five requested model labels and updates the comparison CTA", () => {
    const current = createDefaultCategoryPageDocument(category, []);
    const range = current.nodes.find((node) => node.type === "CATEGORY_PRODUCT_SERIES")!;
    const comparison = current.nodes.find((node) => node.type === "CATEGORY_COMPARISON")!;
    const rangeContent = range.content as Record<string, unknown>;
    const comparisonContent = comparison.content as Record<string, unknown>;
    const withoutModels = pageDocumentSchema.parse({
      ...current,
      nodes: current.nodes.map((node) => node === range
        ? { ...node, content: { ...rangeContent, manualItems: (rangeContent.manualItems as Array<Record<string, unknown>>).map((item) => {
          const withoutModel = { ...item };
          delete withoutModel.model;
          return withoutModel;
        }) } }
        : node === comparison
          ? { ...node, content: { ...comparisonContent, ctaHref: "#selection-guide" } }
          : node),
    });

    const updated = ensureShearingRangeModelsAndSelectorLink(withoutModels);
    const updatedRange = updated.nodes.find((node) => node.type === "CATEGORY_PRODUCT_SERIES")!;
    const updatedComparison = updated.nodes.find((node) => node.type === "CATEGORY_COMPARISON")!;

    expect((((updatedRange.content as Record<string, unknown>).manualItems) as Array<{ model: string }>).map((item) => item.model)).toEqual([
      "QC11K",
      "QC12Y",
      "Q11G",
      "Q11G",
      "Q11",
    ]);
    expect((updatedComparison.content as Record<string, unknown>).ctaHref).toBe("#machine-selector");
    expect(ensureShearingRangeModelsAndSelectorLink(updated)).toEqual(updated);
  });
});
