import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { removeShearingEngineeringAndSelectionGuide } from "@/lib/category-page/shearing-streamline-document";
import type { CategoryPageCategory } from "@/lib/category-page/types";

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
    const source = createDefaultCategoryPageDocument({ ...category, slug: "bending-machines" }, []);
    const engineering = source.nodes.find((node) => node.type === "CATEGORY_ADVANTAGES")!;
    const guide = source.nodes.find((node) => node.type === "CATEGORY_SELECTION_GUIDE")!;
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
