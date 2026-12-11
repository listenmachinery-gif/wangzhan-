import type { ProductDetailPageContent } from "@/lib/product-detail/schema";

const SITE_URL = "https://www.zyroncnc.com";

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
    canonical: PRODUCT_SEO_COPY[slug] ? `/products/${slug}` : seo.canonical,
  };
}

export function resolveProductDetailSeo(content: ProductDetailPageContent) {
  const seo = resolveProductDetailSeoContent(content.slug, content.seo);
  return {
    ...seo,
    canonical: new URL(seo.canonical, SITE_URL).toString(),
  };
}
