import { describe, expect, it } from "vitest";
import { applyLaserProductRangeToDocument, createLaserProductRangeContent, LASER_EXCHANGE_TABLE_SLUG, LASER_PRODUCT_RANGE_DEFINITIONS, upgradeLaserProductRangeContent } from "@/lib/category-page/laser-product-range";
import { categoryProductSeriesContentSchema } from "@/lib/category-page/schemas";
import type { PageDocument } from "@/lib/page-builder/schema";

const legacyItems = [...LASER_PRODUCT_RANGE_DEFINITIONS.map((item, index) => ({
  id: `id-${index}`, productId: `product-${index}`, model: "", label: "Legacy", name: item.name, subtitle: "Legacy",
  description: "Legacy", image: item.image, imageAlt: item.name, videoUrl: "", highlights: [], href: `/products/${item.slug}`, detailsLabel: "View",
})), {
  id: "exchange-id", productId: "exchange-product-id", model: "", label: "Legacy", name: "Exchange-Table Fiber Laser Cutting Machine",
  subtitle: "Legacy", description: "Legacy exchange content", image: "/_optimized/products/catalog/exchange-table-fiber-laser-cutting-machine.webp",
  imageAlt: "Exchange", videoUrl: "", highlights: [], href: `/products/${LASER_EXCHANGE_TABLE_SLUG}`, detailsLabel: "View",
}];

describe("laser cutting product range", () => {
  it("provides three product cards without retaining a hidden exchange-table card", () => {
    const parsed = categoryProductSeriesContentSchema.parse(createLaserProductRangeContent(legacyItems));
    expect(parsed.layout).toBe("STACKED_GLASS");
    expect(parsed.title).toBe("Precision Fiber Laser Cutting Solutions");
    expect(parsed.manualItems).toHaveLength(3);
    expect(parsed.manualItems.filter((item) => item.enabled).map((item) => item.name)).toEqual(LASER_PRODUCT_RANGE_DEFINITIONS.map((item) => item.name));
    expect(parsed.manualItems[0].highlights).toHaveLength(3);
    expect(parsed.manualItems.filter((item) => item.enabled).map((item) => item.model)).toEqual(["ZYS", "ZYST", "ZYT"]);
    expect(parsed.manualItems.filter((item) => item.enabled).map((item) => item.detailsLabel)).toEqual([
      "View Single-Table Laser Cutter",
      "View Sheet & Tube Laser Cutter",
      "View Tube Laser Cutter",
    ]);
    expect(parsed.manualItems.filter((item) => item.enabled).map((item) => item.image)).toEqual([
      "/_optimized/products/laser/range/single-table-fiber-laser-cutting-machine.webp",
      "/_optimized/products/laser/range/sheet-and-tube-fiber-laser-cutting-machine.webp",
      "/_optimized/products/laser/range/fiber-laser-tube-cutting-machine.webp",
    ]);
  });

  it("upgrades only the legacy laser range and never overwrites an edited range", () => {
    const legacy = { ...createLaserProductRangeContent(legacyItems), layout: "STACKED_GLASS", title: "Legacy title", manualItems: legacyItems };
    expect((upgradeLaserProductRangeContent(legacy) as Record<string, unknown>).layout).toBe("STACKED_GLASS");
    expect(upgradeLaserProductRangeContent(legacy)).toEqual({ ...legacy, manualItems: legacyItems.slice(0, 3).map((item, index) => ({ ...item, detailsLabel: LASER_PRODUCT_RANGE_DEFINITIONS[index].detailsLabel })) });
    const edited = { ...createLaserProductRangeContent(legacyItems), title: "Administrator title" };
    expect(upgradeLaserProductRangeContent(edited)).toBe(edited);
  });

  it("changes no document node except PRODUCT RANGE", () => {
    const document = { version: 1, nodes: [
      { id: "hero", type: "CATEGORY_HERO", content: { title: "Keep hero" }, style: { visible: true } },
      { id: "range", type: "CATEGORY_PRODUCT_SERIES", content: { ...createLaserProductRangeContent(legacyItems), layout: "STACKED_GLASS", manualItems: legacyItems }, style: { visible: true, backgroundColor: "#20252B" } },
      { id: "faq", type: "CATEGORY_FAQ", content: { title: "Keep FAQ" }, style: { visible: true } },
    ] } as unknown as PageDocument;
    const next = applyLaserProductRangeToDocument(document);
    expect(next.nodes[0]).toEqual(document.nodes[0]);
    expect(next.nodes[2]).toEqual(document.nodes[2]);
    expect(next.nodes[1].content).toMatchObject({ layout: "STACKED_GLASS", title: "Precision Fiber Laser Cutting Solutions" });
    expect(next.nodes[1].style).toMatchObject({ backgroundColor: "#20252B", textColor: "#FFFFFF", paddingY: 104 });
  });
});
