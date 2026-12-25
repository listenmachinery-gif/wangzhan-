import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryPageTemplate } from "@/components/category-page/CategoryPageTemplate";
import { getCategoryHref } from "@/data/products";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { getCategoryPageRenderContext } from "@/lib/category-page/context";
import { bendingSeriesSeo } from "@/lib/category-page/hydraulic-press-brake-series";
import { SHEARING_SERIES_METADATA } from "@/lib/category-page/shearing-metadata";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";
import { getPublishedCategoryBySlug, listPublishedCategories } from "@/lib/repositories/category-repository";
import { getPublishedPageBySlug } from "@/lib/repositories/page-repository";
import { toPublicCategory, toPublicProduct } from "@/lib/repositories/public-catalogue-view";
import { overlayPublishedSeo } from "@/lib/repositories/seo-repository";
import { listPublishedShippingHighlights } from "@/lib/repositories/shipping-highlight-repository";

export const dynamic = "force-dynamic";

type ProductSeriesPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ProductSeriesPageProps): Promise<Metadata> {
  const { id } = await params;
  const publishedCategory = await getPublishedCategoryBySlug(id);
  if (!publishedCategory) return {};
  const category = toPublicCategory(publishedCategory);
  const seriesMetadata = id === "shearing-machines" ? SHEARING_SERIES_METADATA : id === "bending-machines" ? bendingSeriesSeo : null;
  const fallback: Metadata = {
    title: seriesMetadata?.title ?? `${category.name} | ZYRON Heavy Industry`,
    description: seriesMetadata?.description ?? category.description,
    alternates: { canonical: getCategoryHref(category.id) },
    openGraph: {
      title: seriesMetadata?.title ?? `${category.name} | ZYRON Heavy Industry`,
      description: seriesMetadata?.description ?? category.description,
      url: getCategoryHref(category.id),
      images: [{ url: category.heroImage, alt: category.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: seriesMetadata?.title ?? `${category.name} | ZYRON Heavy Industry`,
      description: seriesMetadata?.description ?? category.description,
      images: [category.heroImage],
    },
  };
  return overlayPublishedSeo(getCategoryHref(category.id), fallback);
}

export default async function ProductSeriesPage({ params }: ProductSeriesPageProps) {
  const { id } = await params;
  const [publishedCategory, publishedDocument, catalogue, shipping] = await Promise.all([
    getPublishedCategoryBySlug(id),
    getPublishedPageBySlug(`series-${id}`),
    listPublishedCategories(),
    listPublishedShippingHighlights({ categorySlug: id, limit: 6 }),
  ]);

  if (!publishedCategory) notFound();

  const publicCategory = toPublicCategory(publishedCategory);
  const publicProducts = publishedCategory.products.map((product) => toPublicProduct(product, publicCategory));
  const category: CategoryPageCategory = {
    id: publishedCategory.id,
    slug: publicCategory.id,
    name: publicCategory.name,
    summary: publicCategory.summary,
    description: publicCategory.description,
    heroImage: publicCategory.heroImage,
    capability: publicCategory.capability,
  };
  const products: CategoryPageProduct[] = publicProducts.map((product, index) => ({
    id: id === "bending-machines" ? publishedCategory.products[index].id : product.id,
    slug: product.id,
    name: product.name,
    summary: product.tagline,
    image: product.image,
  }));
  const document = publishedDocument ?? createDefaultCategoryPageDocument(category, products);

  const context = getCategoryPageRenderContext({
    category,
    products,
    productCategories: catalogue.map(toPublicCategory),
    shippingHighlights: shipping.items.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.document.title,
      summary: item.document.summary,
      countryCode: item.countryCode,
      shipmentDate: item.document.shipmentDate,
      equipmentName: item.document.equipmentName,
      image: item.document.coverMediaId ? `/api/media/${item.document.coverMediaId}` : "",
      imageAlt: item.document.media.find((media) => media.mediaAssetId === item.document.coverMediaId)?.altText || item.document.title,
    })),
  });
  return <CategoryPageTemplate document={document} context={context} />;
}
