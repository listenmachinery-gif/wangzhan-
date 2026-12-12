import {
  productDetailPageContentSchema,
  type ProductDetailPageContent,
} from "@/lib/product-detail/schema";
import { resolveProductDetailSeoContent } from "@/lib/product-detail/seo";

export const FOOT_SHEAR_RELEASE_FINGERPRINT =
  "foot-shear-energy-saving-sync-2026-12-12";

const relatedProducts = {
  eyebrow: "RELATED MACHINES",
  title: "Explore More Shearing Solutions",
  description: "Compare other ZYRON shearing machines for different cutting capacities, production volumes and workshop requirements.",
  items: [
    {
      id: "small-electric-shear",
      title: "Small Electric Shearing Machine",
      description: "Compact electric sheet cutting for routine workshop production.",
      image: "/_optimized/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.webp",
      imageAlt: "ZYRON small electric shearing machine",
      href: "/products/small-electric-shearing-machine",
      ctaLabel: "Learn More",
    },
    {
      id: "energy-saving-electric-shear",
      title: "Energy-Saving Electric Shearing Machine",
      description: "Efficient electric shearing for repeatable sheet-metal production.",
      image: "/_optimized/products/shearing/product-range/energy-saving-electric-shearing-machine.webp",
      imageAlt: "ZYRON energy-saving electric shearing machine",
      href: "/products/energy-saving-electric-shearing-machine",
      ctaLabel: "Learn More",
    },
    {
      id: "hydraulic-swing-beam-shear",
      title: "Hydraulic Swing Beam Shearing Machine",
      description: "Hydraulic swing-beam cutting for flexible workshop requirements.",
      image: "/_optimized/products/shearing/product-range/hydraulic-swing-beam-shearing-machine.webp",
      imageAlt: "ZYRON hydraulic swing beam shearing machine",
      href: "/products/hydraulic-swing-beam-shear",
      ctaLabel: "Learn More",
    },
    {
      id: "hydraulic-guillotine-shear",
      title: "Hydraulic Guillotine Shearing Machine",
      description: "Guided hydraulic shearing for demanding straight-line cutting.",
      image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-hero.webp",
      imageAlt: "ZYRON hydraulic guillotine shearing machine",
      href: "/products/hydraulic-guillotine-shear",
      ctaLabel: "Learn More",
    },
  ],
};

export function isFootShearReleaseApplied(content: ProductDetailPageContent) {
  return content.sourceFingerprint === FOOT_SHEAR_RELEASE_FINGERPRINT;
}

function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalJson(item)]),
    );
  }
  return value;
}

function sameValue(left: unknown, right: unknown) {
  return JSON.stringify(canonicalJson(left)) === JSON.stringify(canonicalJson(right));
}

function containsReleaseFingerprint(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(containsReleaseFingerprint);
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  if (record.sourceFingerprint === FOOT_SHEAR_RELEASE_FINGERPRINT) return true;
  return Object.values(record).some(containsReleaseFingerprint);
}

export type FootShearPublicationState = "complete" | "start" | "resume" | "conflict";

export function classifyFootShearPublication({
  draft,
  published,
  next,
  publishedHistory,
}: {
  draft: unknown;
  published: unknown;
  next: unknown;
  publishedHistory: unknown[];
}): FootShearPublicationState {
  if (containsReleaseFingerprint(published) || publishedHistory.some(containsReleaseFingerprint)) {
    return "complete";
  }
  if (sameValue(draft, next)) return "resume";
  if (sameValue(draft, published)) return "start";
  return "conflict";
}

export function cloneEnergySavingContentForFootShear(
  source: ProductDetailPageContent,
  target: ProductDetailPageContent,
): ProductDetailPageContent {
  const sourceCopy = structuredClone(source);

  return productDetailPageContentSchema.parse({
    ...sourceCopy,
    productId: target.productId,
    slug: target.slug,
    sourceFingerprint: FOOT_SHEAR_RELEASE_FINGERPRINT,
    migrationStatus: "ready",
    reviewNotes: [],
    hero: {
      ...sourceCopy.hero,
      title: target.hero.title,
    },
    sections: {
      ...sourceCopy.sections,
      "product-details": {
        ...sourceCopy.sections["product-details"],
        items: sourceCopy.sections["product-details"].items.slice(0, 4),
      },
      "technical-specifications": structuredClone(target.sections["technical-specifications"]),
      "related-products": structuredClone(relatedProducts),
    },
    seo: resolveProductDetailSeoContent(target.slug, {
      ...sourceCopy.seo,
      canonical: target.seo.canonical,
    }),
  });
}
