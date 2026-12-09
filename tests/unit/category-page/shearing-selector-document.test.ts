import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import {
  ensureShearingSelectorModule,
  SHEARING_SELECTOR_NODE_ID,
} from "@/lib/category-page/shearing-selector-document";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-1",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Sheet metal cutting machines",
  description: "Industrial sheet metal cutting solutions.",
  heroImage: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp",
  capability: "Sheet Metal Cutting",
};

describe("ensureShearingSelectorModule", () => {
  it("inserts the selector exactly once after Machine Comparison", () => {
    const original = createDefaultCategoryPageDocument(category, []);
    const withoutSelector = {
      ...original,
      nodes: original.nodes.filter((node) => node.type !== "CATEGORY_SHEARING_SELECTOR"),
    };

    const updated = ensureShearingSelectorModule(withoutSelector);
    const comparisonIndex = updated.nodes.findIndex((node) => node.type === "CATEGORY_COMPARISON");

    expect(updated.nodes[comparisonIndex + 1]).toMatchObject({
      id: SHEARING_SELECTOR_NODE_ID,
      type: "CATEGORY_SHEARING_SELECTOR",
    });
    expect(updated.nodes.filter((node) => node.type === "CATEGORY_SHEARING_SELECTOR")).toHaveLength(1);
  });

  it("moves an existing selector without resetting CMS copy", () => {
    const original = createDefaultCategoryPageDocument(category, []);
    const selector = original.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR")!;
    const customized = {
      ...selector,
      content: { ...(selector.content as Record<string, unknown>), title: "Custom selector title" },
    };
    const misplaced = {
      ...original,
      nodes: [customized, ...original.nodes.filter((node) => node.type !== "CATEGORY_SHEARING_SELECTOR")],
    };

    const updated = ensureShearingSelectorModule(misplaced);
    const comparisonIndex = updated.nodes.findIndex((node) => node.type === "CATEGORY_COMPARISON");

    expect(updated.nodes[comparisonIndex + 1].content).toMatchObject({ title: "Custom selector title" });
  });
});
