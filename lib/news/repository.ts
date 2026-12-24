import "server-only";

import { db } from "@/lib/db/client";
import type { NewsCategory } from "@/lib/news/schema";
import { publishedNewsFromPageRow, type PublishedNewsArticle } from "@/lib/news/view";

async function publishedRows() {
  return db.sitePage.findMany({
    where: { pageType: "NEWS", status: { in: ["PUBLISHED", "DRAFT"] }, slug: { startsWith: "news-" }, publishedAt: { not: null } },
    select: { id: true, slug: true, status: true, publishedAt: true, updatedAt: true, publishedContent: true },
    orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
  });
}

export async function listPublishedNewsArticles(category?: NewsCategory): Promise<PublishedNewsArticle[]> {
  const articles = (await publishedRows()).map(publishedNewsFromPageRow).filter((article): article is PublishedNewsArticle => Boolean(article));
  return category ? articles.filter((article) => article.category === category) : articles;
}

export async function getPublishedNewsArticle(publicSlug: string) {
  const row = await db.sitePage.findUnique({
    where: { slug: `news-${publicSlug}` },
    select: { id: true, slug: true, pageType: true, status: true, publishedAt: true, updatedAt: true, publishedContent: true },
  });
  return row?.pageType === "NEWS" ? publishedNewsFromPageRow(row) : null;
}

export async function listNewsSitemapRecords() {
  return (await listPublishedNewsArticles())
    .filter((article) => article.seo.robotsIndex)
    .map((article) => ({ href: article.href, updatedAt: article.publishedAt }));
}
