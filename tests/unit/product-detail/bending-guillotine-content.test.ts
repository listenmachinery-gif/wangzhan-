import { isFoldingMachine } from "@/lib/product-detail/folding";
import { describe, expect, it } from "vitest";

import {
  BENDING_GUILLOTINE_TARGETS,
  BENDING_PRODUCT_DETAIL_RELEASE_FINGERPRINT,
  cloneGuillotineContentForBendingMachine,
  isBendingGuillotineTarget,
} from "@/lib/product-detail/bending-guillotine-content";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import { productDetailMetadata } from "@/lib/product-detail/publication";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";

function draft(slug: string, name: string) {
  return createProductDetailDraft({
    productId: `${slug}-product-id`,
    slug,
    name,
    summary: `${name} summary for verified product selection.`,
    description: `${name} description.`,
    categoryName: "Bending Machines",
    image: `/api/media/${slug}-hero`,
    imageAlt: `${name} hero`,
    modules: [],
    legacy: { highlights: [], specs: [], applications: [], options: [] },
  });
}

describe("cloneGuillotineContentForBendingMachine", () => {
  it.each(BENDING_GUILLOTINE_TARGETS)(
    "clones reference content for $slug while preserving identity, parameters and unique SEO",
    (targetConfig) => {
      const source = draft("hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine");
      const target = draft(targetConfig.slug, targetConfig.name);
      source.sections.overview.image.src = "/api/media/reference-overview";
      source.sections["product-details"].items[0].image = "/api/media/reference-detail";
      source.sections["technical-specifications"].rows = [{ id: "source-row", cells: {} }];
      target.sections["technical-specifications"] = {
        ...target.sections["technical-specifications"],
        title: `${targetConfig.name} Technical Parameters`,
        description: "Keep target description only until the exact visual sync runs.",
        columns: [{ key: "model", label: "Model", unit: "" }],
        rows: [{ id: "target-row", cells: { model: `${targetConfig.name} model` } }],
        note: "Keep target parameters.",
      };

      const sourceBefore = structuredClone(source);
      const targetBefore = structuredClone(target);
      const result = cloneGuillotineContentForBendingMachine(source, target);
      const metadata = productDetailMetadata(result);

      expect(result.productId).toBe(target.productId);
      expect(result.slug).toBe(targetConfig.slug);
      expect(result.hero.title).toBe(targetConfig.name);
      expect(result.hero.image).toBe(source.hero.image);
      expect(result.sections.overview.image).toEqual(source.sections.overview.image);
      expect(result.sections["product-details"]).toEqual(source.sections["product-details"]);
      expect(result.sections["technical-specifications"]).toEqual({
        ...source.sections["technical-specifications"],
        columns: target.sections["technical-specifications"].columns,
        rows: target.sections["technical-specifications"].rows,
      });
      expect(result.seo).toMatchObject({
        title: targetConfig.seoTitle,
        description: targetConfig.seoDescription,
        canonical: `/products/${targetConfig.slug}`,
      });
      expect(metadata.title).toEqual(isFoldingMachine(targetConfig.slug) ? { absolute: targetConfig.seoTitle } : targetConfig.seoTitle);
      expect(metadata.description).toBe(targetConfig.seoDescription);
      expect(metadata.alternates?.canonical).toBe(`https://www.zyroncnc.com/products/${targetConfig.slug}`);
      expect(BENDING_PRODUCT_DETAIL_RELEASE_FINGERPRINT).toBe(
        "bending-seven-guillotine-exact-sync-2026-12-13",
      );
      expect(result.sourceFingerprint).toBe(BENDING_PRODUCT_DETAIL_RELEASE_FINGERPRINT);
      expect(productDetailPageContentSchema.safeParse(result).success).toBe(true);
      expect(source).toEqual(sourceBefore);
      expect(target).toEqual(targetBefore);
    },
  );

  it("rejects every product outside the seven-page allowlist", () => {
    const source = draft("hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine");
    const unrelated = draft("unrelated-product", "Unrelated Product");

    expect(isBendingGuillotineTarget("unrelated-product")).toBe(false);
    expect(() => cloneGuillotineContentForBendingMachine(source, unrelated)).toThrow(
      "Unsupported bending product detail target: unrelated-product",
    );
  });
});
