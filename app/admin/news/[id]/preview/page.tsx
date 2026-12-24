import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsArticlePage } from "@/components/news/NewsArticlePage";
import { requirePermission } from "@/lib/auth/guards";
import { publishedNewsFromPageRow } from "@/lib/news/view";
import { PageService } from "@/lib/services/page-service";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function NewsDraftPreview({ params }: { params: Promise<{ id: string }> }) {
  const principal = await requirePermission("page.read");
  const page = await new PageService().get(principal, (await params).id);
  if (page.pageType !== "NEWS") notFound();
  const draft = publishedNewsFromPageRow({
    ...page,
    status: "DRAFT",
    publishedAt: page.publishedAt ?? page.updatedAt,
    publishedContent: page.draftContent,
  });
  if (!draft) notFound();
  return <>
    <p className="mb-4 rounded border bg-white p-3 text-sm">正在预览已保存的新闻草稿。发布后才会显示在官网。</p>
    <NewsArticlePage article={draft} relatedArticles={[]} preview />
  </>;
}
