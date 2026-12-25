import { FOLDING_V2_FINGERPRINT, isFoldingMachine } from "@/lib/product-detail/folding";
import {
  productDetailPageContentSchema,
  type ProductDetailPageContent,
} from "@/lib/product-detail/schema";

export const BENDING_PRODUCT_DETAIL_RELEASE_FINGERPRINT =
  "bending-seven-guillotine-exact-sync-2026-12-13";

export const BENDING_GUILLOTINE_TARGETS = [
  {
    slug: "electro-hydraulic-servo-cnc-press-brake",
    name: "Electro-Hydraulic Servo CNC Press Brake",
    heroTitleLines: ["Electro-Hydraulic Servo", "CNC Press Brake"],
    seoTitle: "Electro-Hydraulic Servo CNC Press Brake | ZYRON",
    seoDescription: "Explore ZYRON’s electro-hydraulic servo CNC press brake for synchronized precision bending. Review model-specific technical parameters and request a suitable machine configuration.",
  },
  {
    slug: "torsion-bar-cnc-press-brake",
    name: "Torsion Bar CNC Press Brake",
    heroTitleLines: ["Torsion Bar", "CNC Press Brake"],
    seoTitle: "Torsion Bar CNC Press Brake | ZYRON",
    seoDescription: "Explore ZYRON’s torsion bar CNC press brake for stable, repeatable sheet-metal bending. Review model-specific technical parameters and request a suitable machine configuration.",
  },
  {
    slug: "nc-hydraulic-press-brake",
    name: "NC Hydraulic Press Brake",
    heroTitleLines: ["NC Hydraulic", "Press Brake"],
    seoTitle: "NC Hydraulic Press Brake | ZYRON",
    seoDescription: "Explore ZYRON’s NC hydraulic press brake for practical, repeatable sheet-metal bending. Review model-specific technical parameters and request a suitable machine configuration.",
  },
  {
    slug: "hydraulic-sheet-metal-folding-machine",
    name: "Hydraulic Sheet Metal Folding Machine",
    heroTitleLines: ["Hydraulic Sheet Metal", "Folding Machine"],
    seoTitle: "Hydraulic Sheet Metal Folding Machine | ZYRON",
    seoDescription: "Explore ZYRON’s hydraulic sheet metal folding machine for powered folding, flanging and angle forming. Review model-specific technical parameters and request a suitable configuration.",
  },
  {
    slug: "electric-sheet-metal-folding-machine",
    name: "Electric Sheet Metal Folding Machine",
    heroTitleLines: ["Electric Sheet Metal", "Folding Machine"],
    seoTitle: "Electric Sheet Metal Folding Machine | ZYRON",
    seoDescription: "Explore ZYRON’s electric sheet metal folding machine for repeatable folding, flanging and angle forming. Review model-specific technical parameters and request a suitable configuration.",
  },
  {
    slug: "pneumatic-sheet-metal-folding-machine",
    name: "Pneumatic Sheet Metal Folding Machine",
    heroTitleLines: ["Pneumatic Sheet Metal", "Folding Machine"],
    seoTitle: "Pneumatic Sheet Metal Folding Machine | ZYRON",
    seoDescription: "Explore ZYRON’s pneumatic sheet metal folding machine for air-powered thin-sheet folding and flanging. Review model-specific technical parameters and request a suitable configuration.",
  },
  {
    slug: "manual-sheet-metal-folding-machine",
    name: "Manual Sheet Metal Folding Machine",
    heroTitleLines: ["Manual Sheet Metal", "Folding Machine"],
    seoTitle: "Manual Sheet Metal Folding Machine | ZYRON",
    seoDescription: "Explore ZYRON’s manual sheet metal folding machine for workshop folding, flanging and angle forming. Review model-specific technical parameters and request a suitable configuration.",
  },
] as const;

export type BendingGuillotineTargetSlug = (typeof BENDING_GUILLOTINE_TARGETS)[number]["slug"];

const targetBySlug = new Map(BENDING_GUILLOTINE_TARGETS.map((target) => [target.slug, target]));

export function isBendingGuillotineTarget(slug: string): slug is BendingGuillotineTargetSlug {
  return targetBySlug.has(slug as BendingGuillotineTargetSlug);
}

export function bendingGuillotineHeroTitleLines(
  slug: string,
  title: string,
): readonly [string, string] | null {
  const target = targetBySlug.get(slug as BendingGuillotineTargetSlug);
  if (!target) return null;
  if (title === target.name) return target.heroTitleLines;

  for (const suffix of ["CNC Press Brake", "Press Brake", "Folding Machine"] as const) {
    if (title.endsWith(suffix) && title.length > suffix.length) {
      return [title.slice(0, -suffix.length).trim(), suffix];
    }
  }

  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return [title, ""];
  const splitAt = Math.ceil(words.length / 2);
  return [words.slice(0, splitAt).join(" "), words.slice(splitAt).join(" ")];
}

export function isBendingProductDetailReleaseApplied(content: ProductDetailPageContent) {
  return content.sourceFingerprint === BENDING_PRODUCT_DETAIL_RELEASE_FINGERPRINT
    || (isFoldingMachine(content.slug) && content.sourceFingerprint === FOLDING_V2_FINGERPRINT);
}

export function cloneGuillotineContentForBendingMachine(
  source: ProductDetailPageContent,
  target: ProductDetailPageContent,
): ProductDetailPageContent {
  const config = targetBySlug.get(target.slug as BendingGuillotineTargetSlug);
  if (!config) {
    throw new Error(`Unsupported bending product detail target: ${target.slug}`);
  }

  const sourceCopy = structuredClone(source);
  const sourceTechnicalSpecifications = structuredClone(
    sourceCopy.sections["technical-specifications"],
  );
  const targetTechnicalSpecifications = target.sections["technical-specifications"];

  return productDetailPageContentSchema.parse({
    ...sourceCopy,
    productId: target.productId,
    slug: target.slug,
    sourceFingerprint: BENDING_PRODUCT_DETAIL_RELEASE_FINGERPRINT,
    migrationStatus: "ready",
    reviewNotes: [],
    hero: {
      ...sourceCopy.hero,
      title: config.name,
    },
    sections: {
      ...sourceCopy.sections,
      "technical-specifications": {
        ...sourceTechnicalSpecifications,
        columns: structuredClone(targetTechnicalSpecifications.columns),
        rows: structuredClone(targetTechnicalSpecifications.rows),
      },
    },
    seo: {
      ...sourceCopy.seo,
      title: config.seoTitle,
      description: config.seoDescription,
      canonical: `/products/${config.slug}`,
    },
  });
}
