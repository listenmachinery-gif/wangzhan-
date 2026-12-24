import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsArticlePage } from "@/components/news/NewsArticlePage";
import { requirePermission } from "@/lib/auth/guards";
import { publishedNewsFromPageRow } from "@/lib/news/view";
import { PageService } from "@/lib/services/page-service";
import { richProductIds } from "@/lib/news/rich-content";
import { listNewsProductOptions } from "@/lib/news/product-options";
import { resolveArticlePresentation } from "@/lib/news/repository";
import { getNewsSettings } from "@/lib/news/settings-repository";
import { newsPageSlug, readNewsArticleDocument } from "@/lib/news/schema";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function NewsDraftPreview({ params }: { params: Promise<{ id: string }> }) {
  const principal = await requirePermission("page.read");
  const page = await new PageService().get(principal, (await params).id);
  if (page.pageType !== "NEWS") notFound();
  const content = readNewsArticleDocument(page.draftContent);
  if (!content) notFound();
  const draft = publishedNewsFromPageRow({
    ...page,
    slug: newsPageSlug(content.slug),
    status: "DRAFT",
    publishedAt: page.publishedAt ?? page.updatedAt,
    publishedContent: page.draftContent,
  }, true);
  if (!draft) notFound();
  const { value: settings } = await getNewsSettings();
  const products = await listNewsProductOptions([...new Set([
    ...(draft.relatedProductIds ?? []),
    ...(draft.body ? richProductIds(draft.body.document) : []),
  ])]);
  return <>
    <p className="mb-4 rounded border bg-white p-3 text-sm">正在预览已保存的新闻草稿。发布后才会显示在官网。</p>
    <NewsArticlePage article={resolveArticlePresentation(draft, settings)} relatedArticles={[]} products={products} preview />
  </>;
}
