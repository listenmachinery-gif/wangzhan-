import "server-only";

import { db } from "@/lib/db/client";
import type { NewsCategory } from "@/lib/news/schema";
import { publishedNewsFromPageRow, type PublishedNewsArticle } from "@/lib/news/view";
import type { NewsSettings } from "@/lib/news/settings";
import { getNewsSettings } from "@/lib/news/settings-repository";
import type { NewsPageRow } from "@/lib/news/view";

const articleSelect = {
  id: true, slug: true, pageType: true, status: true, publishedAt: true, updatedAt: true, publishedContent: true, publishedVersion: true,
  versions: {
    where: { action: "SCHEDULE", publishedAt: { not: null } },
    orderBy: { version: "desc" as const }, take: 1,
    select: { version: true, snapshot: true, publishedAt: true },
  },
} as const;

function activeSnapshot(row: NewsPageRow & {
  publishedVersion: number | null;
  versions: { version: number; snapshot: unknown; publishedAt: Date | null }[];
}) {
  const latest = row.versions[0];
  if (row.publishedAt && latest?.publishedAt && latest.version > (row.publishedVersion ?? 0) && latest.publishedAt <= new Date()) {
    return { ...row, publishedContent: latest.snapshot, publishedAt: latest.publishedAt };
  }
  return row;
}

async function publishedRows() {
  return db.sitePage.findMany({
    where: { pageType: "NEWS", status: { in: ["PUBLISHED", "DRAFT"] }, slug: { startsWith: "news-" }, publishedAt: { not: null } },
    select: articleSelect,
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
  });
}

export async function listPublishedNewsArticles(category?: NewsCategory): Promise<PublishedNewsArticle[]> {
  const articles = (await publishedRows()).map((row) => publishedNewsFromPageRow(activeSnapshot(row)))
    .filter((article): article is PublishedNewsArticle => Boolean(article))
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate) || b.publishedAt.getTime() - a.publishedAt.getTime() || a.id.localeCompare(b.id));
  return category ? articles.filter((article) => article.category === category) : articles;
}

export function resolveArticlePresentation(article: PublishedNewsArticle, settings: NewsSettings) {
  const category = settings.categories.find((item) => item.id === article.primaryCategoryId && item.visible);
  const author = settings.authors.find((item) => item.id === article.authorId && item.visible);
  return {
    ...article,
    categoryView: category ? { label: category.label, href: `/news/category/${category.slug}` } : undefined,
    authorName: article.authorId ? author?.name ?? "" : article.authorName,
    authorRole: article.authorId ? author?.role ?? "" : article.authorRole,
    authorAvatar: article.authorId ? author?.avatar : article.authorAvatar,
    authorBio: author?.bio,
    authorLinkedIn: author?.linkedin,
    authorHref: author ? `/news/author/${author.id}` : undefined,
  };
}

export function relatedNewsArticles(article: PublishedNewsArticle, articles: PublishedNewsArticle[]) {
  const score = (item: PublishedNewsArticle) => {
    const manual = article.relatedArticleIds?.indexOf(item.id) ?? -1;
    if (manual >= 0) return 1000 - manual;
    if (item.relatedProductIds?.some((id) => article.relatedProductIds?.includes(id))) return 300;
    if (article.primaryCategoryId && item.primaryCategoryId === article.primaryCategoryId) return 200;
    if (item.tagIds?.some((id) => article.tagIds?.includes(id))) return 100;
    return item.category === article.category ? 50 : 0;
  };
  return articles.filter((item) => item.id !== article.id).toSorted((a, b) => score(b) - score(a)).slice(0, 3);
}

export async function getPublishedNewsArticle(publicSlug: string) {
  const row = await db.sitePage.findUnique({
    where: { slug: `news-${publicSlug}` },
    select: articleSelect,
  });
  return row?.pageType === "NEWS" ? publishedNewsFromPageRow(activeSnapshot(row)) : null;
}

export async function getNewsHistoricalTarget(publicSlug: string) {
  const match = (await listPublishedNewsArticles()).find((article) => article.slugHistory?.includes(publicSlug));
  return match?.href ?? null;
}

export async function listNewsSitemapRecords() {
  const [articles, { value }] = await Promise.all([listPublishedNewsArticles(), getNewsSettings()]);
  const articleUrls = articles
    .filter((article) => article.seo.robotsIndex)
    .map((article) => ({ href: article.href, updatedAt: article.publishedAt }));
  const categoryUrls = value.categories.flatMap((category) => {
    if (!category.visible) return [];
    const matches = articles.filter((article) => article.primaryCategoryId === category.id || article.categoryIds?.includes(category.id));
    if (!matches.length && value.hideEmptyCategories) return [];
    return [{ href: `/news/category/${category.slug}`, updatedAt: matches[0]?.publishedAt ?? new Date() }];
  });
  return [...articleUrls, ...categoryUrls];
}
