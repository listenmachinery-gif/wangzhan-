import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { removeShearingEngineeringAndSelectionGuide } from "@/lib/category-page/shearing-streamline-document";
import type { CategoryPageCategory } from "@/lib/category-page/types";
import { getComponentDefinition } from "@/lib/page-builder/registry";
import type { PageNode } from "@/lib/page-builder/schema";

const category: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Sheet metal cutting machines",
  description: "Industrial sheet metal cutting solutions.",
  heroImage: "",
  capability: "Sheet Metal Cutting",
};

describe("removeShearingEngineeringAndSelectionGuide", () => {
  it("removes only Engineering and Selection Guide and is idempotent", () => {
    const current = createDefaultCategoryPageDocument(category, []);
    const engineering = {
      id: "legacy-engineering",
      type: "CATEGORY_ADVANTAGES" as const,
      content: getComponentDefinition("CATEGORY_ADVANTAGES")!.defaultContent,
    } as PageNode;
    const guide = {
      id: "legacy-selection-guide",
      type: "CATEGORY_SELECTION_GUIDE" as const,
      content: getComponentDefinition("CATEGORY_SELECTION_GUIDE")!.defaultContent,
    } as PageNode;
    const withLegacyModules = { ...current, nodes: [...current.nodes, engineering, guide] };

    const updated = removeShearingEngineeringAndSelectionGuide(withLegacyModules);

    expect(updated.nodes.some((node) => node.type === "CATEGORY_ADVANTAGES")).toBe(false);
    expect(updated.nodes.some((node) => node.type === "CATEGORY_SELECTION_GUIDE")).toBe(false);
    expect(updated.nodes.some((node) => node.type === "CATEGORY_SHEARING_SELECTOR")).toBe(true);
    expect((updated.nodes.find((node) => node.type === "CATEGORY_HERO")?.content as { secondaryHref: string }).secondaryHref)
      .toBe("/contact?category=shearing-machines");
    expect(removeShearingEngineeringAndSelectionGuide(updated)).toEqual(updated);
  });
});
