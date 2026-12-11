import {
  productDetailPageContentSchema,
  type ProductDetailPageContent,
} from "@/lib/product-detail/schema";
import { resolveProductDetailSeoContent } from "@/lib/product-detail/seo";

export const HYDRAULIC_SWING_BEAM_RELEASE_FINGERPRINT =
  "hydraulic-swing-beam-guillotine-sync-2026-12-10";

export function isHydraulicSwingBeamReleaseApplied(content: ProductDetailPageContent) {
  return content.sourceFingerprint === HYDRAULIC_SWING_BEAM_RELEASE_FINGERPRINT;
}

export function cloneGuillotineContentForSwingBeam(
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
    sourceFingerprint: HYDRAULIC_SWING_BEAM_RELEASE_FINGERPRINT,
    migrationStatus: "ready",
    reviewNotes: [],
    sections: {
      ...sourceCopy.sections,
      "technical-specifications": targetTechnicalSpecifications,
    },
    seo: resolveProductDetailSeoContent(target.slug, target.seo),
  });
}
