import { describe, expect, it } from "vitest";

import {
  cloneGuillotineContentForSwingBeam,
  HYDRAULIC_SWING_BEAM_RELEASE_FINGERPRINT,
  isHydraulicSwingBeamReleaseApplied,
} from "@/lib/product-detail/hydraulic-swing-beam-content";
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

describe("cloneGuillotineContentForSwingBeam", () => {
  it("copies every visible field except the target technical specification section", () => {
    const source = draft("hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine");
    const target = draft("hydraulic-swing-beam-shear", "Hydraulic Swing Beam Shearing Machine");
    source.hero.eyebrow = "GUILLOTINE HERO COPY";
    source.sections.overview.title = "Guillotine overview copy";
    source.sections.overview.image.src = "/api/media/guillotine-overview";
    source.sections["material-versatility"].title = "Guillotine materials copy";
    source.sections["technical-specifications"].title = "Guillotine technical data";
    source.sections["technical-specifications"].columns = [{ key: "model", label: "Model", unit: "" }];
    source.sections["technical-specifications"].rows = [{ id: "guillotine-row", cells: { model: "QC11Y" } }];
    target.sections["technical-specifications"].title = "Swing beam technical data";
    target.sections["technical-specifications"].columns = [
      { key: "model", label: "Model", unit: "" },
      { key: "length", label: "Cutting length", unit: "mm" },
    ];
    target.sections["technical-specifications"].rows = [
      { id: "swing-row", cells: { model: "QC12Y", length: "3200" } },
    ];
    target.sections["technical-specifications"].note = "Keep the swing beam specification note.";
    target.seo.title = "Hydraulic Swing Beam Shearing Machine | ZYRON";
    target.seo.description = "ZYRON hydraulic swing beam shearing machine supports reliable sheet and plate cutting with hydraulic drive, adjustable blade clearance and backgauge positioning.";
    target.seo.canonical = "/products/hydraulic-swing-beam-shear";

    const sourceBefore = structuredClone(source);
    const targetBefore = structuredClone(target);
    const result = cloneGuillotineContentForSwingBeam(source, target);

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
      description: "Explore QC12Y hydraulic swing beam shears with adjustable blade clearance, NC backgauge positioning and reliable hydraulic cutting. Request a quote.",
    });
    expect(result.sourceFingerprint).toBe(HYDRAULIC_SWING_BEAM_RELEASE_FINGERPRINT);
    expect(isHydraulicSwingBeamReleaseApplied(result)).toBe(true);
    expect(isHydraulicSwingBeamReleaseApplied(target)).toBe(false);
    expect(result.migrationStatus).toBe("ready");
    expect(result.reviewNotes).toEqual([]);
    expect(productDetailPageContentSchema.safeParse(result).success).toBe(true);
    expect(source).toEqual(sourceBefore);
    expect(target).toEqual(targetBefore);
  });
});
