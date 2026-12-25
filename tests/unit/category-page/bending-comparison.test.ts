import { describe, expect, it } from "vitest";

import {
  BENDING_COMPARISON_TABLES,
  applyBendingComparisonToDocument,
} from "@/lib/category-page/bending-comparison";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { categoryComparisonContentSchema } from "@/lib/category-page/schemas";

const products = [
  "Electro-Hydraulic Servo CNC Press Brake",
  "Torsion Bar CNC Press Brake",
  "NC Hydraulic Press Brake",
  "Hydraulic Sheet Metal Folding Machine",
  "Electric Sheet Metal Folding Machine",
  "Pneumatic Sheet Metal Folding Machine",
  "Manual Sheet Metal Folding Machine",
].map((name, index) => ({
  id: `product-${index + 1}`,
  slug: `product-${index + 1}`,
  name,
  summary: `Summary ${index + 1}`,
  image: `/product-${index + 1}.png`,
}));

describe("bending comparison", () => {
  it("keeps the supplied press-brake and folding-machine tables separate", () => {
    const document = createDefaultCategoryPageDocument({
      id: "category-bending",
      slug: "bending-machines",
      name: "Bending Machine Series",
      summary: "Press brakes and folders",
      description: "Press brakes and folders",
      heroImage: "/bending-hero.png",
      capability: "Sheet forming and bending",
    }, products);
    const updated = applyBendingComparisonToDocument(document);
    const comparisonNode = updated.nodes.find((node) => node.type === "CATEGORY_COMPARISON");
    const content = categoryComparisonContentSchema.parse(comparisonNode?.content);

    expect(content.comparisonTables).toHaveLength(2);
    expect(content.comparisonTables.map((item) => item.title)).toEqual([
      "Hydraulic Press Brakes · Compare Ram Control, Positioning and Capacity",
      "Sheet Metal Folding Machines · Compare Drive, Sheet Capacity and Working Length",
    ]);
    expect(content.comparisonTables[0].comparison.headers).toHaveLength(4);
    expect(content.comparisonTables[1].comparison.headers).toHaveLength(5);
    expect(content.comparisonTables[0].comparison.rows[3]).toEqual([
      "How bend consistency is achieved",
      "Closed-loop feedback controls ram position. Optional crowning compensates for deflection on long bends.",
      "The torsion bar maintains ram alignment while the CNC repeats the programmed depth and gauge position.",
      "Repeatable gauge and stroke settings help reproduce established bends with less manual measuring.",
    ]);
    expect(content.comparisonTables[1].comparison.rows[5]).toEqual([
      "Corresponding 2,500 mm model",
      "HWS-4 × 2500",
      "DWS-1.5 × 2500",
      "QWS-1.5 × 2500",
      "WS-1.5X2500B",
    ]);
  });

  it("preserves every other module and is idempotent", () => {
    const document = createDefaultCategoryPageDocument({
      id: "category-bending",
      slug: "bending-machines",
      name: "Bending Machine Series",
      summary: "Press brakes and folders",
      description: "Press brakes and folders",
      heroImage: "/bending-hero.png",
      capability: "Sheet forming and bending",
    }, products);
    const heroBefore = document.nodes.find((node) => node.type === "CATEGORY_HERO");
    const first = applyBendingComparisonToDocument(document);
    const second = applyBendingComparisonToDocument(first);

    expect(first.nodes.find((node) => node.type === "CATEGORY_HERO")).toEqual(heroBefore);
    expect(second).toEqual(first);
    expect(BENDING_COMPARISON_TABLES).toHaveLength(2);
  });
});
