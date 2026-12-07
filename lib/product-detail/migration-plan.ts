import type { PageDocument } from "@/lib/page-builder/schema";
import { shouldInitializeProductDetail, shouldRefreshProductDetail } from "@/lib/product-detail/migration";

type Product = { id: string; slug: string };
type ExistingPage = { id: string; slug: string; version: number; draft: PageDocument | null; published?: boolean };

export function planProductDetailDrafts(
  products: Product[],
  existingPages: ExistingPage[],
  options: { refreshNeedsReview?: boolean } = {},
) {
  const pagesBySlug = new Map(existingPages.map((page) => [page.slug, page]));
  const create: Array<{ productId: string; productSlug: string; pageSlug: string }> = [];
  const update: Array<{ productId: string; productSlug: string; pageId: string; pageSlug: string; version: number }> = [];
  const preserve: Array<{ productId: string; productSlug: string; pageId: string; pageSlug: string; version: number }> = [];
  const blocked: Array<{ productId: string; productSlug: string; pageId: string; pageSlug: string; version: number; reason: string }> = [];

  for (const product of products) {
    const pageSlug = `product-${product.slug}`;
    const page = pagesBySlug.get(pageSlug);
    if (!page) {
      create.push({ productId: product.id, productSlug: product.slug, pageSlug });
      continue;
    }
    const item = { productId: product.id, productSlug: product.slug, pageId: page.id, pageSlug, version: page.version };
    if (!page.draft) {
      blocked.push({ ...item, reason: "Existing page draft is invalid and was not overwritten." });
      continue;
    }
    if (shouldInitializeProductDetail(page.draft) || (options.refreshNeedsReview && !page.published && shouldRefreshProductDetail(page.draft))) update.push(item);
    else preserve.push(item);
  }
  return { create, update, preserve, blocked };
}
