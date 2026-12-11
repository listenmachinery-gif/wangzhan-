import {
  productDetailPageContentSchema,
  type ProductDetailPageContent,
} from "@/lib/product-detail/schema";
import { resolveProductDetailSeoContent } from "@/lib/product-detail/seo";

export const COMPACT_ELECTRIC_SHEAR_RELEASE_FINGERPRINT =
  "compact-electric-energy-saving-sync-2026-12-11";

export function isCompactElectricShearReleaseApplied(content: ProductDetailPageContent) {
  return content.sourceFingerprint === COMPACT_ELECTRIC_SHEAR_RELEASE_FINGERPRINT;
}

export function cloneEnergySavingContentForCompactElectricShear(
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
    sourceFingerprint: COMPACT_ELECTRIC_SHEAR_RELEASE_FINGERPRINT,
    migrationStatus: "ready",
    reviewNotes: [],
    sections: {
      ...sourceCopy.sections,
      "technical-specifications": targetTechnicalSpecifications,
    },
    seo: resolveProductDetailSeoContent(target.slug, target.seo),
  });
}
