import { describe, expect, it } from "vitest";

import { createProductDetailDraft } from "@/lib/product-detail/migration";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";

function fixture(slug: string, name: string): ProductDetailPageContent {
  const content = createProductDetailDraft({
    productId: `${slug}-product`,
    slug,
    name,
    summary: `${name} summary.`,
    description: `${name} verified overview.`,
    categoryName: "Shearing Machines",
    image: `/api/media/${slug}-hero`,
    imageAlt: name,
    modules: [],
    legacy: {
      highlights: ["Verified feature"],
      specs: [{ label: "Model", value: slug }],
      applications: ["Sheet metal workshop"],
      options: ["Back gauge"],
    },
  });
  content.migrationStatus = "ready";
  content.reviewNotes = [];
  content.sections["product-details"].items = Array.from({ length: 6 }, (_, index) => ({
    id: `detail-${index + 1}`,
    image: `/api/media/detail-${index + 1}`,
    alt: `Detail ${index + 1}`,
    caption: "",
    componentName: `Detail ${index + 1}`,
    technicalDescription: `Description ${index + 1}.`,
  }));
  return content;
}

describe("Foot Shear managed content recovery", () => {
  it("preserves the Foot Shear identity and specifications while recovering the approved layout", async () => {
    const recovered = await import("@/lib/product-detail/foot-shear-content").catch(() => null);
    expect(recovered).not.toBeNull();
    if (!recovered) return;

    const source = fixture("energy-saving-electric-shearing-machine", "Energy-Saving Electric Shearing Machine");
    const target = fixture("foot-shear", "Foot Shear");
    target.hero.title = "Foot Shear";
    target.hero.image = "/api/media/verified-foot-shear-hero";
    const firstSpecificationKey = target.sections["technical-specifications"].columns[0]!.key;
    target.sections["technical-specifications"].rows[0]!.cells[firstSpecificationKey] = "Q11";
    target.seo.canonical = "/products/foot-shear";
    const sourceBefore = structuredClone(source);
    const targetBefore = structuredClone(target);

    const result = recovered.cloneEnergySavingContentForFootShear(source, target);

    expect(result.productId).toBe(target.productId);
    expect(result.slug).toBe("foot-shear");
    expect(result.hero.title).toBe("Foot Shear");
    expect(result.hero.image).toBe(source.hero.image);
    expect(result.sections["technical-specifications"]).toEqual(target.sections["technical-specifications"]);
    expect(result.sections["product-details"].items).toHaveLength(4);
    expect(result.sections["related-products"]?.items.map((item) => item.href)).toEqual([
      "/products/small-electric-shearing-machine",
      "/products/energy-saving-electric-shearing-machine",
      "/products/hydraulic-swing-beam-shear",
      "/products/hydraulic-guillotine-shear",
    ]);
    expect(result.seo.canonical).toBe("/products/foot-shear");
    expect(result.seo.title).toBe("Foot Operated Shearing Machine & Manual Shear | ZYRON");
    expect(result.seo.description).toBe("Explore Q11 manual foot-operated sheet metal shears in 1000, 1300 and 1500 mm widths. No electricity required. Compare models and request pricing.");
    expect(source).toEqual(sourceBefore);
    expect(target).toEqual(targetBefore);
  });

  it("classifies first-time, resumable, completed and conflicting publication states", async () => {
    const recovered = await import("@/lib/product-detail/foot-shear-content").catch(() => null);
    expect(recovered).not.toBeNull();
    if (!recovered) return;

    const published = { version: "published" };
    const next = { version: "next", sourceFingerprint: recovered.FOOT_SHEAR_RELEASE_FINGERPRINT };

    expect(recovered.classifyFootShearPublication({ draft: published, published, next, publishedHistory: [] })).toBe("start");
    expect(recovered.classifyFootShearPublication({ draft: next, published, next, publishedHistory: [] })).toBe("resume");
    expect(recovered.classifyFootShearPublication({ draft: next, published: next, next, publishedHistory: [] })).toBe("complete");
    expect(recovered.classifyFootShearPublication({ draft: { version: "manual-edit" }, published, next, publishedHistory: [] })).toBe("conflict");
    expect(recovered.classifyFootShearPublication({ draft: published, published, next, publishedHistory: [next] })).toBe("complete");
  });
});
