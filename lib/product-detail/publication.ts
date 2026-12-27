import { wsPreview } from "./ws-content";
import { WS_SLUG } from "./ws-specs";
import { qwsPreview } from "./qws-content";
import { QWS_SLUG } from "./qws-specs";
import { dwsPreview } from "./dws-content";
import { DWS_SLUG } from "./dws-specs";
import { hwsLocalPreview } from "./hws-content";
import { HWS_SLUG } from "./hws-specs";
import { WC67K_SLUG, WC67Y_SLUG } from "@/lib/product-detail/worktable-brake-specs";
import { WE67K_SLUG } from "@/lib/product-detail/we67k";
import { FOOT_SHEAR_SLUG } from "@/lib/product-detail/q11-foot";
import { isPremiumShear, materializePremiumShear } from "@/lib/product-detail/premium-shear-content";
import { isFoldingMachine } from "@/lib/product-detail/folding";
import { productPublicUrl } from "@/lib/products/public-product-url";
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
  const previewFootShear = content.slug === FOOT_SHEAR_SLUG && process.env.ZYRON_FOOT_SHEAR_PREVIEW === "1";
  const previewWE67K = content.slug === WE67K_SLUG && (process.env.ZYRON_WE67K_PREVIEW === "1" || process.env.VERCEL_ENV === "preview");
  const previewWC67K = content.slug === WC67K_SLUG && (process.env.ZYRON_WC67K_PREVIEW === "1" || process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development");
  const previewWC67Y = content.slug === WC67Y_SLUG && (process.env.ZYRON_WC67Y_PREVIEW === "1" || process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development");
  const previewHws = content.slug === HWS_SLUG && (hwsLocalPreview() || process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development");
  const previewDws = content.slug === DWS_SLUG && dwsPreview();
  const previewQws = content.slug === QWS_SLUG && qwsPreview();
  const previewWs = content.slug === WS_SLUG && wsPreview();
  if (premiumQc11k && isPremiumShear(content.slug)) {
    const { title, description, openGraphImage, openGraphImageAlt, targetKeyword } = materializePremiumShear(content).seo;
    const url = productPublicUrl(content.slug);
    const image = { url: new URL(openGraphImage, url).href, alt: openGraphImageAlt };
    return {
      title: { absolute: title }, description, ...(targetKeyword ? { keywords: targetKeyword } : {}), alternates: { canonical: url },
      robots: { index: !previewFootShear && !previewWE67K && !previewWC67K && !previewWC67Y && !previewHws && !previewDws && !previewQws && !previewWs && seo.robotsIndex, follow: !previewFootShear && !previewWE67K && !previewWC67K && !previewWC67Y && !previewHws && !previewDws && !previewQws && !previewWs && seo.robotsIndex },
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
