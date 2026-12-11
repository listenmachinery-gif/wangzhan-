import {
  productDetailPageContentSchema,
  type ProductDetailPageContent,
} from "@/lib/product-detail/schema";
import { resolveProductDetailSeoContent } from "@/lib/product-detail/seo";

export const ENERGY_SAVING_ELECTRIC_SHEAR_RELEASE_FINGERPRINT =
  "energy-saving-electric-guillotine-sync-2026-12-10";

export function isEnergySavingElectricShearReleaseApplied(content: ProductDetailPageContent) {
  return content.sourceFingerprint === ENERGY_SAVING_ELECTRIC_SHEAR_RELEASE_FINGERPRINT;
}

export function cloneGuillotineContentForEnergySavingElectricShear(
  source: ProductDetailPageContent,
  target: ProductDetailPageContent,
): ProductDetailPageContent {
  const sourceCopy = structuredClone(source);
  const targetTechnicalSpecifications = structuredClone(
    target.sections["technical-specifications"],
  );

  return productDetailPageContentSchema.parse({
    ...sourceCopy,
    productId: target.productId,
    slug: target.slug,
    sourceFingerprint: ENERGY_SAVING_ELECTRIC_SHEAR_RELEASE_FINGERPRINT,
    migrationStatus: "ready",
    reviewNotes: [],
    sections: {
      ...sourceCopy.sections,
      "technical-specifications": targetTechnicalSpecifications,
    },
    seo: resolveProductDetailSeoContent(target.slug, target.seo),
  });
}
