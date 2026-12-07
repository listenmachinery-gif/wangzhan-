import type { Metadata } from "next";

import type { PageDocument } from "@/lib/page-builder/schema";
import { productDetailPublicationIssues } from "@/lib/product-detail/publishing";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "@/lib/product-detail/schema";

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

export function productDetailMetadata(content: ProductDetailPageContent): Metadata {
  return {
    title: content.seo.title,
    description: content.seo.description,
    alternates: { canonical: content.seo.canonical },
    robots: { index: content.seo.robotsIndex, follow: content.seo.robotsIndex },
    openGraph: {
      title: content.seo.title,
      description: content.seo.description,
      url: content.seo.canonical,
      images: [{ url: content.seo.openGraphImage, alt: content.seo.openGraphImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: content.seo.title,
      description: content.seo.description,
      images: [content.seo.openGraphImage],
    },
  };
}
