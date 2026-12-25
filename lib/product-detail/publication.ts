import { qc12yDescription, qc12yPageData, QC12Y_SLUG, QC12Y_TITLE } from "@/lib/product-detail/qc12y";
import { qc11kDescription, qc11kPageData, QC11K_PATH, QC11K_SLUG, QC11K_TITLE } from "@/lib/product-detail/qc11k";
import { isFoldingMachine } from "@/lib/product-detail/folding";
import type { Metadata } from "next";

import type { PageDocument } from "@/lib/page-builder/schema";
import { productDetailPublicationIssues } from "@/lib/product-detail/publishing";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "@/lib/product-detail/schema";
import { resolveProductDetailSeo } from "@/lib/product-detail/seo";

export function resolvePublishedProductDetail(
  document: PageDocument | null | undefined,
  productSlug: string,
  productId?: string,
): ProductDetailPageContent | null {
  if (!document || productDetailPublicationIssues(document, `product-${productSlug}`).length) return null;
  const node = document.nodes.find((item) => item.type === "PRODUCT_DETAIL_PAGE");
  const parsed = productDetailPageContentSchema.safeParse(node?.content);
  if (!parsed.success || (productId && parsed.data.productId !== productId)) return null;
  return parsed.data;
}

export function productDetailMetadata(content: ProductDetailPageContent, premiumQc11k = false): Metadata {
  const seo = resolveProductDetailSeo(content);
  if (premiumQc11k && (content.slug === QC11K_SLUG || content.slug === QC12Y_SLUG)) {
    const swingBeam = content.slug === QC12Y_SLUG;
    const { models, views } = swingBeam ? qc12yPageData(content) : qc11kPageData(content);
    const description = swingBeam ? qc12yDescription(models.length) : qc11kDescription(models.length);
    const title = swingBeam ? QC12Y_TITLE : QC11K_TITLE;
    const url = new URL(swingBeam ? `/products/${QC12Y_SLUG}` : QC11K_PATH, "https://www.zyroncnc.com").href;
    const image = { url: new URL(views[0].src, url).href, alt: views[0].alt };
    return {
      title: { absolute: title }, description, alternates: { canonical: url },
      robots: { index: seo.robotsIndex, follow: seo.robotsIndex },
      openGraph: { type: "website", siteName: "ZYRON", title, description, url, images: [image] },
      twitter: { card: "summary_large_image", title, description, images: [image] },
    };
  }
  const folding = isFoldingMachine(content.slug);
  const socialImage = folding ? new URL(seo.openGraphImage, "https://www.zyroncnc.com").href : seo.openGraphImage;
  return {
    title: folding ? { absolute: seo.title } : seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
    robots: { index: seo.robotsIndex, follow: seo.robotsIndex },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: seo.canonical,
      images: [{ url: socialImage, alt: seo.openGraphImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: folding ? [{ url: socialImage, alt: seo.openGraphImageAlt }] : [socialImage],
    },
  };
}
