import { describe, expect, it } from "vitest";

import { planCategoryPageDrafts } from "../../../scripts/seed-category-page-drafts";

describe("category page draft initialization", () => {
  it("creates only missing category drafts and preserves every existing page", () => {
    const plan = planCategoryPageDrafts(
      [
        { id: "cat-shearing", slug: "shearing-machines", name: "Shearing Machines" },
        { id: "cat-bending", slug: "bending-machines", name: "Bending Machines" },
        { id: "cat-laser", slug: "laser-cutting-machines", name: "Laser Cutting Machines" },
      ],
      [
        { id: "page-shearing", slug: "series-shearing-machines", version: 7 },
        { id: "unrelated-page", slug: "products", version: 12 },
      ],
    );

    expect(plan.create.map((item) => item.pageSlug)).toEqual([
      "series-bending-machines",
      "series-laser-cutting-machines",
    ]);
    expect(plan.preserve).toEqual([
      {
        categoryId: "cat-shearing",
        categorySlug: "shearing-machines",
        pageId: "page-shearing",
        pageSlug: "series-shearing-machines",
        version: 7,
      },
    ]);
  });

  it("is idempotent after all category drafts exist", () => {
    const categories = [
      { id: "cat-shearing", slug: "shearing-machines", name: "Shearing Machines" },
      { id: "cat-bending", slug: "bending-machines", name: "Bending Machines" },
    ];
    const existing = [
      { id: "page-shearing", slug: "series-shearing-machines", version: 2 },
      { id: "page-bending", slug: "series-bending-machines", version: 4 },
    ];

    const firstPlan = planCategoryPageDrafts(categories, existing);
    const secondPlan = planCategoryPageDrafts(categories, existing);

    expect(firstPlan.create).toEqual([]);
    expect(secondPlan).toEqual(firstPlan);
    expect(secondPlan.preserve).toHaveLength(2);
  });
});
