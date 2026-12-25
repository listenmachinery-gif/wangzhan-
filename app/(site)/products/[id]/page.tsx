import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { ProductViewTracker } from "@/components/analytics/ProductViewTracker";
import { Qc11kPage } from "@/components/product-detail/qc11k/Qc11kPage";
import { QC12Y_SLUG } from "@/lib/product-detail/qc12y";
import { QC11K_SLUG } from "@/lib/product-detail/qc11k";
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
};

const loadUnifiedProductPage = cache(async (slug: string) => {
  const dataSlug = productDataSlugForPublicSlug(slug);
  const product = await getPublishedProductBySlug(dataSlug);
  if (!product || product.source !== "database") return null;

  const document = await getPublishedPageBySlug(`product-${dataSlug}`);
  const content = resolvePublishedProductDetail(document, dataSlug, product.id);
  if (!document || !content) return null;

  return { product, document, content };
});

export async function generateMetadata({ params }: ProductDetailProps): Promise<Metadata> {
  const { id } = await params;
  const page = await loadUnifiedProductPage(id);
  return page ? productDetailMetadata(page.content, (page.content.slug === QC11K_SLUG || page.content.slug === QC12Y_SLUG)) : {};
}

export default async function ProductDetailPage({ params }: ProductDetailProps) {
  const { id } = await params;
  const page = await loadUnifiedProductPage(id);
  if (!page) notFound();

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

  const premiumShear = page.content.slug === QC11K_SLUG || page.content.slug === QC12Y_SLUG;
  const email = premiumShear ? (await getSiteNavigationView()).navigation.footer?.email ?? DEFAULT_NAVIGATION.footer?.email ?? "" : "";
  return (
    <>
      <ProductViewTracker
        productId={page.product.id}
        productSlug={page.product.slug}
        productName={page.product.name}
        productCategory={page.product.categoryName}
      />
      {premiumShear ? <Qc11kPage content={page.content} productName={page.product.name} email={email} /> : <PageRenderer document={document} />}
    </>
  );
}
