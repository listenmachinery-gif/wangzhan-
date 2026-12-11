import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { productPublicPath } from "@/lib/products/public-product-url";

const SITE_URL = "https://www.zyroncnc.com";
const HYDRAULIC_GUILLOTINE_TITLE = "Hydraulic Guillotine Shearing Machine | ZYRON";
const HYDRAULIC_GUILLOTINE_DESCRIPTION =
  "Explore the ZYRON hydraulic guillotine shearing machine, its rigid welded frame, guided blade beam, material capability, options, applications and verified technical specifications.";

type ProductDetailSeo = ProductDetailPageContent["seo"];

const PRODUCT_SEO_COPY: Record<string, Pick<ProductDetailSeo, "title" | "description">> = {
  "compact-electric-shearing-machine": {
    title: "Small Electric Shearing Machine | ZYRON",
    description:
      "ZYRON small electric shearing machine supports straight, repeatable thin-sheet cutting with a compact mechanical drive and adjustable backgauge positioning.",
  },
  "energy-saving-electric-shearing-machine": {
    title: "Energy-Saving Electric Shearing Machine | ZYRON",
    description:
      "ZYRON energy-saving electric shearing machine supports repeatable thin-sheet cutting with an efficient mechanical drive and adjustable backgauge positioning.",
  },
  "hydraulic-swing-beam-shear": {
    title: "Hydraulic Swing Beam Shearing Machine | ZYRON",
    description:
      "ZYRON hydraulic swing beam shearing machine supports reliable sheet and plate cutting with hydraulic drive, adjustable blade clearance and backgauge positioning.",
  },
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
        title:
          content.slug === "compact-electric-shearing-machine" || content.seo.title === HYDRAULIC_GUILLOTINE_TITLE
            ? replacement.title
            : content.seo.title,
        description:
          content.seo.description === HYDRAULIC_GUILLOTINE_DESCRIPTION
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
