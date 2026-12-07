import { describe, expect, it } from "vitest";

import {
  createLaserComparisonContent,
  LASER_COMPARISON_COPY,
  upgradeLaserComparisonContent,
} from "@/lib/category-page/laser-comparison";
import { categoryComparisonContentSchema } from "@/lib/category-page/schemas";

const legacy = {
  ...createLaserComparisonContent(),
  title: "Find the Right Fiber Laser Cutting Machine Series for Your Production.",
  comparison: {
    headers: [
      "COMPARISON ITEM",
      "Exchange-Table Fiber Laser Cutting Machine",
      "Fiber Tube Laser Cutting Machine",
      "Sheet and Tube Fiber Laser Cutting Machine",
      "Single-Table Fiber Laser Cutting Machine",
    ],
    rows: [
      ["Product Positioning", "A", "B", "C", "D"],
      ["Typical Application", "A", "B", "C", "D"],
      ["Selection Basis", "A", "B", "C", "D"],
      ["Configuration", "A", "B", "C", "D"],
      ["Engineering Support", "A", "B", "C", "D"],
    ],
  },
};

describe("laser comparison content", () => {
  it("contains exactly three machine columns and eight complete comparison rows", () => {
    const content = categoryComparisonContentSchema.parse(createLaserComparisonContent());

    expect(content.layout).toBe("SHEARING_MATRIX");
    expect(content.comparison.headers).toEqual(LASER_COMPARISON_COPY.comparison.headers);
    expect(content.comparison.rows).toEqual(LASER_COMPARISON_COPY.comparison.rows);
    expect(content.comparison.headers).toHaveLength(4);
    expect(content.comparison.rows).toHaveLength(8);
    expect(content.products).toHaveLength(3);
    expect(content.comparisonTables).toEqual([]);
    expect(content.ctaHref).toBe("#machine-selector");
  });

  it("upgrades only the existing generated laser matrix and preserves administrator edits", () => {
    const upgraded = categoryComparisonContentSchema.parse(upgradeLaserComparisonContent(legacy));
    const edited = { ...legacy, title: "Administrator-authored comparison" };

    expect(upgraded.title).toBe(LASER_COMPARISON_COPY.title);
    expect(upgraded.comparison.rows).toHaveLength(8);
    expect(upgradeLaserComparisonContent(edited)).toBe(edited);
  });
});
