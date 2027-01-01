import { ZysPage } from "@/components/product-detail/zys/ZysPage";
import { TrPage } from "@/components/product-detail/tr/TrPage";
import { W11bPage } from "@/components/product-detail/w11b/W11bPage";
import { AutoRollPage } from "@/components/product-detail/auto-roll/AutoRollPage";
import { W12Page } from "@/components/product-detail/w12/W12Page";
import { PressPage } from "@/components/product-detail/press/PressPage";
import { PRESS_DEFAULT, PRESS_SLUG } from "@/lib/product-detail/press";
import { JH21Page } from "@/components/product-detail/jh21/JH21Page";
import { JH21_DEFAULT, JH21_SLUG } from "@/lib/product-detail/jh21";
import { JH25Page } from "@/components/product-detail/jh25/JH25Page";
import { JH25_DEFAULT, JH25_SLUG } from "@/lib/product-detail/jh25";
import { W12_DEFAULT, W12_SLUG } from "@/lib/product-detail/w12";
import { AUTO_ROLL_DEFAULT, AUTO_ROLL_SLUG } from "@/lib/product-detail/auto-roll";
import { W11B_DEFAULT, W11B_SLUG } from "@/lib/product-detail/w11b";
import { TR_DEFAULT, TR_SLUG } from "@/lib/product-detail/tr";
import { withZysContent } from "@/lib/product-detail/zys-content";
import { ZYST_SLUG } from "@/lib/product-detail/zyst-schema";
import { ZYT_SLUG } from "@/lib/product-detail/zyt-schema";
import { ZYS_SLUG } from "@/lib/product-detail/zys-schema";
import { zysMetadata, zysStructuredData } from "@/lib/product-detail/zys-seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { ProductViewTracker } from "@/components/analytics/ProductViewTracker";
import { Qc11kPage } from "@/components/product-detail/qc11k/Qc11kPage";
import { WS_SLUG } from "@/lib/product-detail/ws-specs";
import { resolveWsWorkpieceMedia } from "@/lib/product-detail/ws-workpiece-media";
import { resolveWsEngineeringMedia } from "@/lib/product-detail/ws-engineering-media";
import { QWS_SLUG } from "@/lib/product-detail/qws-specs";
import { resolveQwsWorkpieceMedia } from "@/lib/product-detail/qws-workpiece-media";
import { isPremiumShear, materializePremiumShear } from "@/lib/product-detail/premium-shear-content";
import { DEFAULT_NAVIGATION } from "@/lib/navigation/default-navigation";
import { getSiteNavigationView } from "@/lib/repositories/site-navigation-view";
import { PageRenderer } from "@/components/page-builder/PageRenderer";
import { isFoldingMachine } from "@/lib/product-detail/folding";
import { productDetailMetadata, resolvePublishedProductDetail } from "@/lib/product-detail/publication";
import { productDataSlugForPublicSlug, productPublicPath } from "@/lib/products/public-product-url";
import { getPublishedPageBySlug } from "@/lib/repositories/page-repository";
import { getPublishedProductBySlug, listPublishedProductSlugs } from "@/lib/repositories/product-repository";

export const dynamic = "force-dynamic";

type ProductDetailProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ model?: string | string[] }>;
};

const loadUnifiedProductPage = cache(async (slug: string) => {
  const dataSlug = productDataSlugForPublicSlug(slug);
  const product = await getPublishedProductBySlug(dataSlug);
  if (!product || product.source !== "database") return null;

  const document = await getPublishedPageBySlug(`product-${dataSlug}`);
  const content = resolvePublishedProductDetail(document, dataSlug, product.id);
  if (!document || !content) return null;

  return { product, document, content: withZysContent(content) };
});

export async function generateMetadata({ params }: ProductDetailProps): Promise<Metadata> {
  const { id } = await params;
  const page = await loadUnifiedProductPage(id);
  if (page?.content.slug === TR_SLUG || page?.content.slug === W11B_SLUG || page?.content.slug === AUTO_ROLL_SLUG || page?.content.slug === W12_SLUG || page?.content.slug === PRESS_SLUG || page?.content.slug === JH21_SLUG || page?.content.slug === JH25_SLUG) {
    const meta = productDetailMetadata(page.content);
    const { copy, media } = page.content.slug === JH25_SLUG ? page.content.jh25 ?? JH25_DEFAULT
      : page.content.slug === JH21_SLUG ? page.content.jh21 ?? JH21_DEFAULT
      : page.content.slug === PRESS_SLUG ? page.content.press ?? PRESS_DEFAULT
      : page.content.slug === W12_SLUG ? page.content.w12 ?? W12_DEFAULT
      : page.content.slug === AUTO_ROLL_SLUG ? page.content.autoRoll ?? AUTO_ROLL_DEFAULT
      : page.content.slug === W11B_SLUG ? page.content.w11b ?? W11B_DEFAULT : page.content.tr ?? TR_DEFAULT;
    const image = { url: media.hero[0].src, alt: media.hero[0].alt };
    return { ...meta, title: { absolute: copy.title }, description: copy.description,
      ...(page.content.slug === JH25_SLUG && process.env.VERCEL_ENV !== "production" ? { robots: { index: false, follow: false } } : {}),
      openGraph: { ...meta.openGraph, title: copy.title, description: copy.description, images: [image] },
      twitter: { card: "summary_large_image", title: copy.title, description: copy.description, images: [image] },
    };
  }
  if (page?.content.slug === ZYST_SLUG && page.content.zyst) return zysMetadata(page.content.zyst);
  if (page?.content.slug === ZYT_SLUG && page.content.zyt) return zysMetadata(page.content.zyt);
  if (page?.content.slug === ZYS_SLUG && page.content.zys) return zysMetadata(page.content.zys);
  return page ? productDetailMetadata(page.content, isPremiumShear(page.content.slug)) : {};
}

export default async function ProductDetailPage({ params, searchParams }: ProductDetailProps) {
  const { id } = await params;
  const page = await loadUnifiedProductPage(id);
  if (!page) notFound();

  if (page.content.slug === JH25_SLUG) {
    const content = page.content.jh25 ?? JH25_DEFAULT;
    const origin = "https://www.zyroncnc.com";
    const url = new URL(productPublicPath(JH25_SLUG), origin).href;
    const structured = { "@context": "https://schema.org", "@graph": [
      { "@type": "Product", name: content.copy.heading, brand: { "@type": "Brand", name: "ZYRON" },
        description: content.copy.description, url, image: content.media.hero.map(item => new URL(item.src, origin).href) },
      { "@type": "BreadcrumbList", itemListElement: [
        ["Home", origin], ["Products", origin + "/products"], [content.copy.heading, url],
      ].map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })) },
    ] };
    return <>
      <ProductViewTracker productId={page.product.id} productSlug={page.product.slug} productName={content.copy.heading} productCategory={page.product.categoryName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <JH25Page content={content} productId={page.product.id} liveInquiry={process.env.VERCEL_ENV === "production"} />
    </>;
  }

  if (page.content.slug === JH21_SLUG) {
    const content = page.content.jh21 ?? JH21_DEFAULT;
    const origin = "https://www.zyroncnc.com";
    const url = new URL(productPublicPath(JH21_SLUG), origin).href;
    const structured = { "@context": "https://schema.org", "@graph": [
      { "@type": "Product", name: content.copy.heading, brand: { "@type": "Brand", name: "ZYRON" },
        description: content.copy.description, url, image: content.media.hero.map(item => new URL(item.src, origin).href) },
      { "@type": "BreadcrumbList", itemListElement: [
        ["Home", origin], ["Products", origin + "/products"], [content.copy.heading, url],
      ].map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })) },
    ] };
    return <>
      <ProductViewTracker productId={page.product.id} productSlug={page.product.slug} productName={content.copy.heading} productCategory={page.product.categoryName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <JH21Page content={content} productId={page.product.id} liveInquiry={process.env.VERCEL_ENV === "production"} />
    </>;
  }

  if (page.content.slug === PRESS_SLUG) {
    const content = page.content.press ?? PRESS_DEFAULT;
    const origin = "https://www.zyroncnc.com";
    const url = new URL(productPublicPath(PRESS_SLUG), origin).href;
    const structured = { "@context": "https://schema.org", "@graph": [
      { "@type": "Product", name: content.copy.heading, brand: { "@type": "Brand", name: "ZYRON" },
        description: content.copy.description, url, image: content.media.hero.map(item => new URL(item.src, origin).href) },
      { "@type": "BreadcrumbList", itemListElement: [
        ["Home", origin], ["Products", origin + "/products"], [content.copy.heading, url],
      ].map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })) },
    ] };
    return <>
      <ProductViewTracker productId={page.product.id} productSlug={page.product.slug} productName={page.product.name} productCategory={page.product.categoryName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <PressPage content={content} productId={page.product.id} liveInquiry={process.env.VERCEL_ENV === "production"} />
    </>;
  }

  if (page.content.slug === W12_SLUG) {
    const content = page.content.w12 ?? W12_DEFAULT;
    const { navigation } = await getSiteNavigationView();
    const origin = "https://www.zyroncnc.com";
    const url = new URL(productPublicPath(W12_SLUG), origin).href;
    const structured = { "@context": "https://schema.org", "@graph": [
      { "@type": "Product", name: content.copy.heading, brand: { "@type": "Brand", name: "ZYRON" },
        description: content.copy.description, url, image: content.media.hero.map(item => new URL(item.src, origin).href) },
      { "@type": "BreadcrumbList", itemListElement: [
        ["Home", origin], ["Products", origin + "/products"], ["Plate Rolling Machines", origin + "/products/series/plate-rolling-machines"], [content.copy.heading, url],
      ].map(([name,item], index) => ({ "@type": "ListItem", position: index + 1, name, item })) },
    ] };
    return <>
      <ProductViewTracker productId={page.product.id} productSlug={page.product.slug} productName={page.product.name} productCategory={page.product.categoryName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <W12Page content={content} productId={page.product.id} liveInquiry={process.env.VERCEL_ENV === "production"}
        email={navigation.footer?.email ?? DEFAULT_NAVIGATION.footer?.email ?? ""} />
    </>;
  }

  if (page.content.slug === AUTO_ROLL_SLUG) {
    const content = page.content.autoRoll ?? AUTO_ROLL_DEFAULT;
    const { navigation } = await getSiteNavigationView();
    const origin = "https://www.zyroncnc.com";
    const structured = { "@context": "https://schema.org", "@type": "Product", name: content.copy.heading,
      brand: { "@type": "Brand", name: "ZYRON" }, description: content.copy.description,
      url: new URL(productPublicPath(AUTO_ROLL_SLUG), origin).href,
      image: content.media.hero.map(item => new URL(item.src, origin).href),
    };
    return <>
      <ProductViewTracker productId={page.product.id} productSlug={page.product.slug} productName={page.product.name} productCategory={page.product.categoryName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <AutoRollPage content={content} email={navigation.footer?.email ?? DEFAULT_NAVIGATION.footer?.email ?? ""} />
    </>;
  }

  if (page.content.slug === W11B_SLUG) {
    const content = page.content.w11b ?? W11B_DEFAULT;
    const { navigation } = await getSiteNavigationView();
    const origin = "https://www.zyroncnc.com";
    const structured = { "@context": "https://schema.org", "@type": "Product", name: content.copy.heading,
      brand: { "@type": "Brand", name: "ZYRON" }, description: content.copy.description,
      url: new URL(productPublicPath(W11B_SLUG), origin).href,
      image: content.media.hero.map(item => new URL(item.src, origin).href),
    };
    return <>
      <ProductViewTracker productId={page.product.id} productSlug={page.product.slug} productName={page.product.name} productCategory={page.product.categoryName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <W11bPage content={content} email={navigation.footer?.email ?? DEFAULT_NAVIGATION.footer?.email ?? ""} />
    </>;
  }

  if (page.content.slug === TR_SLUG) {
    const content = page.content.tr ?? TR_DEFAULT;
    const { navigation } = await getSiteNavigationView();
    const canonical = productPublicPath(TR_SLUG);
    const structured = { "@context": "https://schema.org", "@type": "Product", name: content.copy.heading,
      brand: { "@type": "Brand", name: "ZYRON" }, description: content.copy.description,
      url: new URL(canonical, "https://www.zyroncnc.com").href,
      image: content.media.hero.map(item => new URL(item.src, "https://www.zyroncnc.com").href),
    };
    return <>
      <ProductViewTracker productId={page.product.id} productSlug={page.product.slug} productName={page.product.name} productCategory={page.product.categoryName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <TrPage content={content} email={navigation.footer?.email ?? DEFAULT_NAVIGATION.footer?.email ?? ""} />
    </>;
  }

  const laser = page.content.slug === ZYT_SLUG ? page.content.zyt : page.content.slug === ZYST_SLUG ? page.content.zyst : page.content.slug === ZYS_SLUG ? page.content.zys : undefined;
  if (laser) {
    const [query, { navigation }] = await Promise.all([searchParams, getSiteNavigationView()]);
    return <>
      <ProductViewTracker productId={page.product.id} productSlug={page.product.slug} productName={page.product.name} productCategory={page.product.categoryName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(zysStructuredData(laser)).replace(/</g, "\\u003c") }} />
      <ZysPage content={laser} productId={page.product.id} productName={page.product.name}
        requestedModel={typeof query.model === "string" ? query.model : undefined}
        email={navigation.footer?.email ?? DEFAULT_NAVIGATION.footer?.email} />
    </>;
  }

  const related = page.content.sections["related-products"];
  let document = page.document;
  if (isFoldingMachine(page.content.slug) && related) {
    const visible = new Set((await listPublishedProductSlugs()).filter(isFoldingMachine).map(productPublicPath));
    visible.delete(productPublicPath(page.content.slug));
    const items = related.items.filter(({ href }) => visible.has(href));
    const sections = { ...page.content.sections };
    if (items.length) sections["related-products"] = { ...related, items };
    else delete sections["related-products"];
    document = {
      ...document,
      nodes: document.nodes.map((node) => node.type === "PRODUCT_DETAIL_PAGE" ? {
        ...node, content: { ...page.content, sections },
      } : node),
    };
  }

  const premiumShear = isPremiumShear(page.content.slug);
  const email = premiumShear ? (await getSiteNavigationView()).navigation.footer?.email ?? DEFAULT_NAVIGATION.footer?.email ?? "" : "";
  let detailContent = page.content;
  let workpieceMedia: Parameters<typeof Qc11kPage>[0]["workpieceMedia"];
  if (detailContent.slug === WS_SLUG) {
    const materialized = materializePremiumShear(detailContent);
    const [engineering, workpieces] = await Promise.all([
      resolveWsEngineeringMedia(materialized.sections["product-details"]),
      resolveWsWorkpieceMedia(materialized.sections["material-versatility"].items),
    ]);
    workpieceMedia = workpieces;
    detailContent = { ...materialized, sections: { ...materialized.sections, "product-details": engineering } };
  }
  if (page.content.slug === QWS_SLUG) {
    workpieceMedia = await resolveQwsWorkpieceMedia(materializePremiumShear(page.content).sections["material-versatility"].items);
  }
  return (
    <>
      <ProductViewTracker
        productId={page.product.id}
        productSlug={page.product.slug}
        productName={page.product.name}
        productCategory={page.product.categoryName}
      />
      {premiumShear ? <Qc11kPage content={detailContent} productName={page.product.name} email={email} workpieceMedia={workpieceMedia} /> : <PageRenderer document={document} />}
    </>
  );
}
