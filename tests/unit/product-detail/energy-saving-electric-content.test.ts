import { describe, expect, it } from "vitest";

import {
  cloneGuillotineContentForEnergySavingElectricShear,
  ENERGY_SAVING_ELECTRIC_SHEAR_RELEASE_FINGERPRINT,
  isEnergySavingElectricShearReleaseApplied,
} from "@/lib/product-detail/energy-saving-electric-content";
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

describe("cloneGuillotineContentForEnergySavingElectricShear", () => {
  it("copies the guillotine presentation while retaining the Q11G specification section", () => {
    const source = draft("hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine");
    const target = draft("energy-saving-electric-shearing-machine", "Energy-Saving Electric Shearing Machine");
    source.hero.eyebrow = "GUILLOTINE HERO COPY";
    source.sections.overview.title = "Guillotine overview copy";
    source.sections.overview.image.src = "/api/media/guillotine-overview";
    source.sections["product-details"].items[0].image = "/api/media/guillotine-detail";
    source.sections["technical-specifications"].title = "Guillotine technical data";
    source.sections["technical-specifications"].columns = [{ key: "model", label: "Model", unit: "" }];
    source.sections["technical-specifications"].rows = [{ id: "guillotine-row", cells: { model: "QC11Y" } }];
    target.sections["technical-specifications"].title = "Q11G Technical Specifications";
    target.sections["technical-specifications"].columns = [
      { key: "model", label: "Model", unit: "" },
      { key: "length", label: "Cutting length", unit: "mm" },
    ];
    target.sections["technical-specifications"].rows = [
      { id: "q11g-row", cells: { model: "Q11G-3×2500", length: "2500" } },
    ];
    target.sections["technical-specifications"].note = "Keep the verified Q11G specification note.";
    target.seo.title = "Energy-Saving Electric Shearing Machine | ZYRON";
    target.seo.description = "ZYRON energy-saving electric shearing machine supports repeatable thin-sheet cutting with an efficient mechanical drive and adjustable backgauge positioning.";
    target.seo.canonical = "/products/energy-saving-electric-shearing-machine";

    const sourceBefore = structuredClone(source);
    const targetBefore = structuredClone(target);
    const result = cloneGuillotineContentForEnergySavingElectricShear(source, target);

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
      description: "Explore Q11G electric sheet metal shears with a mechanical drive, adjustable backgauge and energy-conscious operation. Compare models and configurations.",
    });
    expect(result.sourceFingerprint).toBe(ENERGY_SAVING_ELECTRIC_SHEAR_RELEASE_FINGERPRINT);
    expect(isEnergySavingElectricShearReleaseApplied(result)).toBe(true);
    expect(isEnergySavingElectricShearReleaseApplied(target)).toBe(false);
    expect(result.migrationStatus).toBe("ready");
    expect(result.reviewNotes).toEqual([]);
    expect(productDetailPageContentSchema.safeParse(result).success).toBe(true);
    expect(source).toEqual(sourceBefore);
    expect(target).toEqual(targetBefore);
  });
});
