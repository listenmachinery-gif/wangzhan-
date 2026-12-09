import "server-only";

import { productCategories as legacyCategories, products as legacyProducts } from "@/data/products";
import { db } from "@/lib/db/client";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";
import { listPublishedShippingHighlights } from "@/lib/repositories/shipping-highlight-repository";

export async function getAdminCategoryPageContext(identifier: { id: string } | { slug: string }): Promise<CategoryPageRenderContext | null> {
  const categoryRow = await db.productCategory.findUnique({
    where: "id" in identifier ? { id: identifier.id } : { slug: identifier.slug },
    select: {
      id: true, slug: true, name: true, summary: true, description: true,
      products: { select: { id: true, slug: true, name: true, summary: true }, orderBy: [{ position: "asc" }, { slug: "asc" }] },
    },
  });
  if (!categoryRow) return null;
  const [categoryRows, shipping] = await Promise.all([
    db.productCategory.findMany({ select: { slug: true, name: true, summary: true, description: true }, orderBy: [{ position: "asc" }, { slug: "asc" }] }),
    listPublishedShippingHighlights({ categorySlug: categoryRow.slug, limit: 6 }),
  ]);
  const legacyCategory = legacyCategories.find((item) => item.id === categoryRow.slug);
  const fallbackImage = "/_optimized/products/product-center-hero.webp";
  return {
    category: {
      id: categoryRow.id,
      slug: categoryRow.slug,
      name: categoryRow.name,
      summary: categoryRow.summary,
      description: categoryRow.description,
      heroImage: legacyCategory?.heroImage ?? fallbackImage,
      capability: legacyCategory?.capability ?? categoryRow.summary ?? categoryRow.name,
    },
    products: categoryRow.products.map((product) => {
      const legacyProduct = legacyProducts.find((item) => item.id === product.slug);
      return { id: product.id, slug: product.slug, name: product.name, summary: product.summary, image: legacyProduct?.image ?? fallbackImage };
    }),
    productCategories: categoryRows.map((category) => {
      const legacy = legacyCategories.find((item) => item.id === category.slug);
      return {
        id: category.slug,
        name: category.name,
        navLabel: legacy?.navLabel ?? category.name,
        summary: category.summary ?? legacy?.summary ?? "",
        description: category.description ?? legacy?.description ?? category.summary ?? "",
        image: legacy?.image ?? fallbackImage,
        heroImage: legacy?.heroImage ?? fallbackImage,
        capability: legacy?.capability ?? category.summary ?? category.name,
      };
    }),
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
  };
}
