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

export function productDetailMetadata(content: ProductDetailPageContent): Metadata {
  const seo = resolveProductDetailSeo(content);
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
