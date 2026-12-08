import { describe, expect, it } from "vitest";

import {
  PRODUCT_DETAIL_ANCHORS,
  productDetailPageContentSchema,
} from "@/lib/product-detail/schema";
import { createProductDetailDraft } from "@/lib/product-detail/migration";

const source = {
  productId: "product-1",
  slug: "precision-machine",
  name: "Precision Machine",
  summary: "Verified production summary.",
  description: "Verified production description.",
  categoryName: "Industrial Machines",
  image: "/products/precision-machine.png",
  imageAlt: "ZYRON Precision Machine",
  modules: [],
  legacy: {
    highlights: ["Rigid frame", "Controlled motion", "Service access"],
    specs: [{ label: "Working length", value: "3200 mm" }],
    applications: ["Cabinet production"],
    options: ["Safety guard"],
  },
};

describe("product detail page schema", () => {
  it("defines the exact eight public anchors in the required order", () => {
    expect(PRODUCT_DETAIL_ANCHORS).toEqual([
      "overview",
      "core-advantages",
      "product-details",
      "material-versatility",
      "technical-specifications",
      "optional-configurations",
      "industry-applications",
      "request-a-quote",
    ]);
  });

  it("accepts a complete migrated draft and keeps product identity fixed", () => {
    const result = productDetailPageContentSchema.parse(createProductDetailDraft(source));
    expect(result.productId).toBe("product-1");
    expect(result.slug).toBe("precision-machine");
    expect(Object.keys(result.sections)).toEqual(PRODUCT_DETAIL_ANCHORS);
    expect(result.hero.backgroundImage).toBe("/products/explorer/industrial-studio-background.webp");
  });

  it("adds the shared industrial banner background to previously published product content", () => {
    const legacyContent = createProductDetailDraft(source);
    const legacyHero = { ...legacyContent.hero } as Partial<typeof legacyContent.hero>;
    delete legacyHero.backgroundImage;

    const result = productDetailPageContentSchema.parse({ ...legacyContent, hero: legacyHero });

    expect(result.hero.backgroundImage).toBe("/products/explorer/industrial-studio-background.webp");
  });

  it("rejects missing modules, unsafe HTML and off-site media URLs", () => {
    const complete = createProductDetailDraft(source);
    const missingOverview = Object.fromEntries(
      Object.entries(complete.sections).filter(([key]) => key !== "overview"),
    );
    expect(() => productDetailPageContentSchema.parse({ ...complete, sections: missingOverview })).toThrow();
    expect(() => productDetailPageContentSchema.parse({
      ...complete,
      hero: { ...complete.hero, title: "<script>alert(1)</script>" },
    })).toThrow();
    expect(() => productDetailPageContentSchema.parse({
      ...complete,
      hero: { ...complete.hero, image: "https://untrusted.example/machine.png" },
    })).toThrow();
  });
});

