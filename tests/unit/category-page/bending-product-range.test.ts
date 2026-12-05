import { describe, expect, it } from "vitest";

import {
  BENDING_PRODUCT_RANGE_ITEMS,
  applyBendingProductRangeToDocument,
} from "@/lib/category-page/bending-product-range";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";

const products = BENDING_PRODUCT_RANGE_ITEMS.map((item, index) => ({
  id: `product-${index + 1}`,
  slug: `bending-product-${index + 1}`,
  name: item.name,
  summary: `Legacy summary ${index + 1}`,
  image: `/legacy-${index + 1}.png`,
}));

describe("bending product range", () => {
  it("applies the seven Electro.docx cards while preserving product media and links", () => {
    const document = createDefaultCategoryPageDocument({
      id: "category-bending",
      slug: "bending-machines",
      name: "Bending Machine Series",
      summary: "Press brakes and folders",
      description: "Press brakes and folders",
      heroImage: "/bending-hero.png",
      capability: "Sheet forming and bending",
    }, products);

    const updated = applyBendingProductRangeToDocument(document);
    const productRange = updated.nodes.find((node) => node.type === "CATEGORY_PRODUCT_SERIES");
    const items = (productRange?.content as { manualItems: Array<Record<string, unknown>> }).manualItems;

    expect(items).toHaveLength(7);
    expect(items.map((item) => item.model)).toEqual(["WE67K", "WC67K", "WC67Y", "HWS", "DWS", "QWS", "WS"]);
    expect(items.map((item) => item.image)).toEqual(products.map((product) => product.image));
    expect(items.map((item) => item.href)).toEqual(products.map((product) => `/products/${product.slug}`));
    expect(items[0]).toMatchObject({
      name: "Electro-Hydraulic Servo CNC Press Brake",
      subtitle: "Precision Bending for Multi-Bend Parts",
      description: "This CNC press brake uses linear scales to track both ends of the ram and correct their movement during each stroke, helping manufacturers hold consistent bend angles across a production run.",
      highlights: [
        "Independent Y1 and Y2 ram control",
        "Programmable backgauge positions for each bend",
        "Optional crowning for angle consistency on long parts",
      ],
      detailsLabel: "View Servo CNC Press Brake",
    });
    expect(items[6]).toMatchObject({
      name: "Manual Sheet Metal Folding Machine",
      subtitle: "Hand Folding for One-Off Parts and Short Runs",
      detailsLabel: "View Manual Folding Machine",
    });
  });

  it("changes only the product range module and is idempotent", () => {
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
    const first = applyBendingProductRangeToDocument(document);
    const second = applyBendingProductRangeToDocument(first);

    expect(first.nodes.find((node) => node.type === "CATEGORY_HERO")).toEqual(heroBefore);
    expect(second).toEqual(first);
  });
});
