import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { productPublicPath } from "@/lib/products/public-product-url";

const SITE_URL = "https://www.zyroncnc.com";
const HYDRAULIC_GUILLOTINE_TITLE = "Hydraulic Guillotine Shearing Machine | ZYRON";
const HYDRAULIC_GUILLOTINE_DESCRIPTION =
  "Explore the ZYRON hydraulic guillotine shearing machine, its rigid welded frame, guided blade beam, material capability, options, applications and verified technical specifications.";
const LEGACY_FOOT_SHEAR_TITLE = "Foot Shear | ZYRON Heavy Industry";
const LEGACY_FOOT_SHEAR_DESCRIPTION =
  "Manual straight cutting for light-gauge sheet metal with foot-pedal control and no electrical power.";
const PREVIOUS_FOOT_SHEAR_TITLE = "Foot Shearing Machine | ZYRON";
const PREVIOUS_FOOT_SHEAR_DESCRIPTION =
  "Explore the ZYRON Q11 foot shearing machine for manual, electricity-free straight cutting of light-gauge sheet metal in workshops and small-batch production.";
const CURRENT_SMALL_ELECTRIC_DESCRIPTION =
  "ZYRON small electric shearing machine supports straight, repeatable thin-sheet cutting with a compact mechanical drive and adjustable backgauge positioning.";
const CURRENT_ENERGY_SAVING_DESCRIPTION =
  "ZYRON energy-saving electric shearing machine supports repeatable thin-sheet cutting with an efficient mechanical drive and adjustable backgauge positioning.";
const CURRENT_SWING_BEAM_DESCRIPTION =
  "ZYRON hydraulic swing beam shearing machine supports reliable sheet and plate cutting with hydraulic drive, adjustable blade clearance and backgauge positioning.";
const CURRENT_FOOT_SHEAR_DESCRIPTION =
  "Explore ZYRON’s foot-operated sheet metal shear for straight cuts. Review machine specifications and request a quote for your sheet metal workshop.";

type ProductDetailSeo = ProductDetailPageContent["seo"];

const PRODUCT_SEO_COPY: Record<string, Pick<ProductDetailSeo, "title" | "description">> = {
  "hydraulic-guillotine-shear": {
    title: "Hydraulic Guillotine Shearing Machine | ZYRON",
    description:
      "Explore QC11K hydraulic guillotine shears with guided blade movement, adjustable blade clearance and rake angle. Compare models and request a quote.",
  },
  "compact-electric-shearing-machine": {
    title: "Small Electric Shearing Machine | ZYRON",
    description:
      "Compact electric sheet metal shears for small workshops and thin-sheet cutting. Explore Q11G models from 600 to 2500 mm and request pricing.",
  },
  "energy-saving-electric-shearing-machine": {
    title: "Energy-Saving Electric Shearing Machine | ZYRON",
    description:
      "Explore Q11G electric sheet metal shears with a mechanical drive, adjustable backgauge and energy-conscious operation. Compare models and configurations.",
  },
  "hydraulic-swing-beam-shear": {
    title: "Hydraulic Swing Beam Shearing Machine | ZYRON",
    description:
      "Explore QC12Y hydraulic swing beam shears with adjustable blade clearance, NC backgauge positioning and reliable hydraulic cutting. Request a quote.",
  },
  "foot-shear": {
    title: "Foot Operated Shearing Machine & Manual Shear | ZYRON",
    description:
      "Explore Q11 manual foot-operated sheet metal shears in 1000, 1300 and 1500 mm widths. No electricity required. Compare models and request pricing.",
  },
};

const LEGACY_DESCRIPTIONS: Readonly<Record<string, readonly string[]>> = {
  "hydraulic-guillotine-shear": [HYDRAULIC_GUILLOTINE_DESCRIPTION],
  "compact-electric-shearing-machine": [HYDRAULIC_GUILLOTINE_DESCRIPTION, CURRENT_SMALL_ELECTRIC_DESCRIPTION],
  "energy-saving-electric-shearing-machine": [HYDRAULIC_GUILLOTINE_DESCRIPTION, CURRENT_ENERGY_SAVING_DESCRIPTION],
  "hydraulic-swing-beam-shear": [HYDRAULIC_GUILLOTINE_DESCRIPTION, CURRENT_SWING_BEAM_DESCRIPTION],
  "foot-shear": [
    HYDRAULIC_GUILLOTINE_DESCRIPTION,
    LEGACY_FOOT_SHEAR_DESCRIPTION,
    PREVIOUS_FOOT_SHEAR_DESCRIPTION,
    CURRENT_FOOT_SHEAR_DESCRIPTION,
  ],
};

const LEGACY_TITLES: Readonly<Record<string, readonly string[]>> = {
  "hydraulic-guillotine-shear": [HYDRAULIC_GUILLOTINE_TITLE],
  "compact-electric-shearing-machine": [HYDRAULIC_GUILLOTINE_TITLE, "Small Electric Shearing Machine | ZYRON"],
  "energy-saving-electric-shearing-machine": [HYDRAULIC_GUILLOTINE_TITLE, "Energy-Saving Electric Shearing Machine | ZYRON"],
  "hydraulic-swing-beam-shear": [HYDRAULIC_GUILLOTINE_TITLE, "Hydraulic Swing Beam Shearing Machine | ZYRON"],
  "foot-shear": [
    HYDRAULIC_GUILLOTINE_TITLE,
    LEGACY_FOOT_SHEAR_TITLE,
    PREVIOUS_FOOT_SHEAR_TITLE,
    "Foot Shearing Machine for Sheet Metal | ZYRON",
  ],
};

export function resolveProductDetailSeoContent(slug: string, seo: ProductDetailSeo): ProductDetailSeo {
  return {
    ...seo,
    ...PRODUCT_SEO_COPY[slug],
    canonical: PRODUCT_SEO_COPY[slug] ? productPublicPath(slug) : seo.canonical,
  };
}

export function resolveProductDetailSeo(content: ProductDetailPageContent) {
  const replacement = PRODUCT_SEO_COPY[content.slug];
  const seo = replacement
    ? {
        ...content.seo,
        title: content.slug === "compact-electric-shearing-machine" || LEGACY_TITLES[content.slug]?.includes(content.seo.title)
          ? replacement.title
          : content.seo.title,
        description: LEGACY_DESCRIPTIONS[content.slug]?.includes(content.seo.description)
          ? replacement.description
          : content.seo.description,
        canonical: productPublicPath(content.slug),
      }
    : content.seo;
  return {
    ...seo,
    canonical: new URL(seo.canonical, SITE_URL).toString(),
  };
}
