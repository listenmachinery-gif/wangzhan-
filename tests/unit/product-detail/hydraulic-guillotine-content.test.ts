import { describe, expect, it } from "vitest";

import {
  HYDRAULIC_GUILLOTINE_OVERWRITING_RELEASE_FINGERPRINT,
  HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS,
  restoreHydraulicGuillotineProductDetailDocument,
  selectHydraulicGuillotineRecoveryDocument,
  upgradeHydraulicGuillotineProductDetailContent,
  upgradeHydraulicGuillotineProductDetailDocument,
} from "@/lib/product-detail/hydraulic-guillotine-content";
import { createProductDetailDraft, productDetailDocument } from "@/lib/product-detail/migration";
import { PRODUCT_DETAIL_HERO_BACKGROUND, productDetailPageContentSchema } from "@/lib/product-detail/schema";

function baseContent() {
  return createProductDetailDraft({
    productId: "hydraulic-guillotine",
    slug: "hydraulic-guillotine-shear",
    name: "Hydraulic Guillotine Shearing Machine",
    summary: "A verified hydraulic guillotine shear.",
    description: "Verified product description.",
    categoryName: "Shearing Machines",
    image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp",
    imageAlt: "ZYRON hydraulic guillotine shearing machine",
    modules: [
      { type: "TECHNICAL", data: { title: "Specifications", columns: [{ key: "model", label: "Model" }, { key: "length", label: "Cutting length", unit: "mm" }], rows: [{ model: "QC11Y-6×3200", length: "3200" }] } },
    ],
    legacy: { highlights: [], specs: [], applications: [], options: [] },
  });
}

describe("hydraulic guillotine managed detail content", () => {
  it("seeds every reference module while preserving verified specification data", () => {
    const original = baseContent();
    const upgraded = upgradeHydraulicGuillotineProductDetailContent(original);

    expect(upgraded.hero.eyebrow).toBe("PRECISION SHEET METAL CUTTING");
    expect(upgraded.sourceFingerprint).toBe("hydraulic-guillotine-reference-2026-12-09-v5-preserve-cms");
    expect(upgraded.hero.image).toBe("/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-white.webp");
    expect(upgraded.hero.backgroundImage).toBe(PRODUCT_DETAIL_HERO_BACKGROUND);
    expect(upgraded.hero.highlights).toEqual(["Rigid Construction", "Precision Cutting", "Reliable Hydraulic System"]);
    expect(upgraded.sections.overview.highlights).toHaveLength(3);
    expect(upgraded.sections["core-advantages"].items).toHaveLength(6);
    expect(upgraded.sections["product-details"].items).toHaveLength(6);
    expect(new Set(upgraded.sections["product-details"].items.map((item) => item.image)).size).toBeGreaterThan(1);
    expect(upgraded.sections["material-versatility"].items).toHaveLength(6);
    expect(upgraded.sections["optional-configurations"].items).toHaveLength(8);
    expect(upgraded.sections["industry-applications"].items).toHaveLength(6);
    expect(upgraded.sections["technical-specifications"].columns).toEqual(original.sections["technical-specifications"].columns);
    expect(upgraded.sections["technical-specifications"].rows).toEqual(original.sections["technical-specifications"].rows);
    expect(upgraded.sections["material-versatility"].items.every((item) => item.image.startsWith("/products/"))).toBe(true);
  });

  it("removes the overview helper copy while retaining editable descriptions for the remaining modules", () => {
    const upgraded = upgradeHydraulicGuillotineProductDetailContent(baseContent());
    expect(upgraded.sections.overview.description).toBe("");

    const sectionKeys = [
      "core-advantages",
      "product-details",
      "material-versatility",
      "technical-specifications",
      "optional-configurations",
      "industry-applications",
      "request-a-quote",
    ] as const;

    for (const sectionKey of sectionKeys) {
      expect(upgraded.sections[sectionKey].description.trim(), `${sectionKey} description`).not.toBe("");
    }
  });

  it("rejects accidental use for any other product", () => {
    const original = baseContent();
    original.slug = "another-product";
    expect(() => upgradeHydraulicGuillotineProductDetailContent(original)).toThrow(/hydraulic-guillotine-shear/);
  });

  it("upgrades the managed page node without changing document settings", () => {
    const document = productDetailDocument(baseContent());
    const upgraded = upgradeHydraulicGuillotineProductDetailDocument(document);
    expect(upgraded).not.toBe(document);
    expect(upgraded.renderMode).toBe(document.renderMode);
    expect(upgraded.nodes).toHaveLength(1);
    expect(upgraded.nodes[0].content).toMatchObject({
      slug: "hydraulic-guillotine-shear",
      migrationStatus: "ready",
    });
  });

  it("restores the previous published content while retaining only the latest additive changes", () => {
    const previousContent = upgradeHydraulicGuillotineProductDetailContent(baseContent());
    previousContent.sourceFingerprint = "administrator-customized-v3";
    previousContent.hero.title = "Administrator-edited hydraulic guillotine title";
    previousContent.hero.image = "/api/media/custom-hydraulic-hero";
    previousContent.sections.overview.image.src = "/api/media/custom-overview-image";
    previousContent.sections.overview.description = "";
    previousContent.sections["core-advantages"].description = "Administrator-edited advantages description.";
    previousContent.sections["product-details"].items[0].componentName = "Administrator-edited component name";
    const previousDocument = productDetailDocument(previousContent);

    const overwrittenContent = upgradeHydraulicGuillotineProductDetailContent(baseContent());
    overwrittenContent.sourceFingerprint = HYDRAULIC_GUILLOTINE_OVERWRITING_RELEASE_FINGERPRINT;
    const overwrittenDocument = productDetailDocument(overwrittenContent);

    const recoverySource = selectHydraulicGuillotineRecoveryDocument(overwrittenDocument, [overwrittenDocument, previousDocument]);
    const restoredDocument = restoreHydraulicGuillotineProductDetailDocument(recoverySource);
    const restored = productDetailPageContentSchema.parse(restoredDocument.nodes[0].content);

    expect(restored.sourceFingerprint).toBe("hydraulic-guillotine-reference-2026-12-09-v5-preserve-cms");
    expect(restored.hero.title).toBe("Administrator-edited hydraulic guillotine title");
    expect(restored.hero.image).toBe("/api/media/custom-hydraulic-hero");
    expect(restored.sections.overview.image.src).toBe("/api/media/custom-overview-image");
    expect(restored.sections.overview.description).toBe("");
    expect(restored.sections["core-advantages"].description).toBe("Administrator-edited advantages description.");
    expect(restored.sections["product-details"].items[0].componentName).toBe("Administrator-edited component name");

    const expected = structuredClone(previousContent);
    expected.sourceFingerprint = "hydraulic-guillotine-reference-2026-12-09-v5-preserve-cms";
    expected.sections.overview.description = HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS.overview;
    expect(restored).toEqual(expected);
  });
});
