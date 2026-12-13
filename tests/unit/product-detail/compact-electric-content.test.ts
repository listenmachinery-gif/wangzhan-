import { describe, expect, it } from "vitest";

import {
  cloneEnergySavingContentForCompactElectricShear,
  COMPACT_ELECTRIC_SHEAR_RELEASE_FINGERPRINT,
  isCompactElectricShearReleaseApplied,
} from "@/lib/product-detail/compact-electric-content";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";

function draft(slug: string, name: string) {
  return createProductDetailDraft({
    productId: `${slug}-product-id`,
    slug,
    name,
    summary: `${name} summary`,
    description: `${name} description`,
    categoryName: "Shearing Machines",
    image: `/api/media/${slug}-hero`,
    imageAlt: `${name} hero`,
    modules: [],
    legacy: { highlights: [], specs: [], applications: [], options: [] },
  });
}

describe("cloneEnergySavingContentForCompactElectricShear", () => {
  it("copies every energy-saving module while retaining the compact machine specifications", () => {
    const source = draft(
      "energy-saving-electric-shearing-machine",
      "Energy-Saving Electric Shearing Machine",
    );
    const target = draft(
      "compact-electric-shearing-machine",
      "Small Electric Shearing Machine",
    );
    source.hero.eyebrow = "ENERGY-SAVING HERO COPY";
    source.hero.image = "/api/media/energy-saving-hero";
    source.sections.overview.title = "Energy-saving overview copy";
    source.sections.overview.image.src = "/api/media/energy-saving-overview";
    source.sections["product-details"].items[0].image = "/api/media/energy-saving-detail";
    source.sections["technical-specifications"].title = "Energy-saving technical data";
    source.sections["technical-specifications"].columns = [{ key: "model", label: "Model", unit: "" }];
    source.sections["technical-specifications"].rows = [{ id: "energy-row", cells: { model: "Q11G-3×2500" } }];
    target.sections["technical-specifications"].title = "Small Electric Shear Technical Specifications";
    target.sections["technical-specifications"].columns = [
      { key: "model", label: "Model", unit: "" },
      { key: "length", label: "Cutting length", unit: "mm" },
    ];
    target.sections["technical-specifications"].rows = [
      { id: "compact-row", cells: { model: "Q11G-2×600", length: "600" } },
    ];
    target.sections["technical-specifications"].note = "Keep the compact machine specification note.";
    target.seo.title = "Small Electric Shearing Machine | ZYRON";
    target.seo.description = "ZYRON small electric shearing machine supports straight, repeatable thin-sheet cutting with a compact mechanical drive and adjustable backgauge positioning.";
    target.seo.canonical = "/products/small-electric-shearing-machine";

    const sourceBefore = structuredClone(source);
    const targetBefore = structuredClone(target);
    const result = cloneEnergySavingContentForCompactElectricShear(source, target);

    expect(result.hero).toEqual(source.hero);
    for (const key of Object.keys(source.sections) as Array<keyof typeof source.sections>) {
      expect(result.sections[key]).toEqual(
        key === "technical-specifications" ? target.sections[key] : source.sections[key],
      );
    }
    expect(result.productId).toBe(target.productId);
    expect(result.slug).toBe(target.slug);
    expect(result.seo).toEqual({
      ...target.seo,
      description: "Compact electric sheet metal shears for small workshops and thin-sheet cutting. Explore Q11G models from 600 to 2500 mm and request pricing.",
    });
    expect(result.sourceFingerprint).toBe(COMPACT_ELECTRIC_SHEAR_RELEASE_FINGERPRINT);
    expect(isCompactElectricShearReleaseApplied(result)).toBe(true);
    expect(isCompactElectricShearReleaseApplied(target)).toBe(false);
    expect(result.migrationStatus).toBe("ready");
    expect(result.reviewNotes).toEqual([]);
    expect(productDetailPageContentSchema.safeParse(result).success).toBe(true);
    expect(source).toEqual(sourceBefore);
    expect(target).toEqual(targetBefore);
  });
});
