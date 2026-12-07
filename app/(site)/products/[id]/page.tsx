import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { ProductViewTracker } from "@/components/analytics/ProductViewTracker";
import { PageRenderer } from "@/components/page-builder/PageRenderer";
import { productDetailMetadata, resolvePublishedProductDetail } from "@/lib/product-detail/publication";
import { getPublishedPageBySlug } from "@/lib/repositories/page-repository";
import { getPublishedProductBySlug } from "@/lib/repositories/product-repository";

export const dynamic = "force-dynamic";

type ProductDetailProps = {
  params: Promise<{ id: string }>;
};

const loadUnifiedProductPage = cache(async (slug: string) => {
  const product = await getPublishedProductBySlug(slug);
  if (!product || product.source !== "database") return null;

  const document = await getPublishedPageBySlug(`product-${slug}`);
  const content = resolvePublishedProductDetail(document, slug, product.id);
  if (!document || !content) return null;

  return { product, document, content };
});

export async function generateMetadata({ params }: ProductDetailProps): Promise<Metadata> {
  const { id } = await params;
  const page = await loadUnifiedProductPage(id);
  return page ? productDetailMetadata(page.content) : {};
}

export default async function ProductDetailPage({ params }: ProductDetailProps) {
  const { id } = await params;
  const page = await loadUnifiedProductPage(id);
  if (!page) notFound();

  return (
    <>
      <ProductViewTracker
        productId={page.product.id}
        productSlug={page.product.slug}
        productName={page.product.name}
        productCategory={page.product.categoryName}
      />
      <PageRenderer document={page.document} />
    </>
  );
}
