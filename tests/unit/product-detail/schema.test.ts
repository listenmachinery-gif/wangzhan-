import { describe, expect, it } from "vitest";

import {
  PRODUCT_DETAIL_ANCHORS,
  PRODUCT_DETAIL_HERO_BACKGROUND,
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
    expect(result.hero.backgroundImage).toBe(PRODUCT_DETAIL_HERO_BACKGROUND);
  });

  it("adds the shared industrial banner background to previously published product content", () => {
    const legacyContent = createProductDetailDraft(source);
    const legacyHero = { ...legacyContent.hero } as Partial<typeof legacyContent.hero>;
    delete legacyHero.backgroundImage;

    const result = productDetailPageContentSchema.parse({ ...legacyContent, hero: legacyHero });

    expect(result.hero.backgroundImage).toBe(PRODUCT_DETAIL_HERO_BACKGROUND);
  });

  it("keeps material media optional for old pages and accepts editable material media", () => {
    const legacyContent = createProductDetailDraft(source);
    legacyContent.sections["material-versatility"].items = [{
      id: "mild-steel",
      material: "Mild steel",
      capability: "Verified mild steel capability.",
      limitations: "Confirm the selected model.",
      verified: true,
      image: "",
      imageAlt: "",
    }];
    delete (legacyContent.sections["material-versatility"].items[0] as Partial<(typeof legacyContent.sections["material-versatility"]["items"])[number]>).image;
    delete (legacyContent.sections["material-versatility"].items[0] as Partial<(typeof legacyContent.sections["material-versatility"]["items"])[number]>).imageAlt;
    const legacy = productDetailPageContentSchema.parse(legacyContent);
    expect(legacy.sections["material-versatility"].items[0]).toMatchObject({ image: "", imageAlt: "" });

    const withMedia = structuredClone(legacyContent);
    Object.assign(withMedia.sections["material-versatility"].items[0], {
      image: "/products/materials/mild-steel.webp",
      imageAlt: "Mild steel sheets",
    });
    const parsed = productDetailPageContentSchema.parse(withMedia);
    expect(parsed.sections["material-versatility"].items[0]).toMatchObject({
      image: "/products/materials/mild-steel.webp",
      imageAlt: "Mild steel sheets",
    });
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

