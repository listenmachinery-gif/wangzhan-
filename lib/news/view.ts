import { newsArticleContentSchema, newsPublicPathForPageSlug, type NewsArticleContent } from "@/lib/news/schema";

export type NewsPageRow = {
  id: string;
  slug: string;
  status: string;
  publishedAt: Date | null;
  updatedAt: Date;
  publishedContent: unknown;
};

export type PublishedNewsArticle = NewsArticleContent & {
  id: string;
  href: string;
  publishedAt: Date;
  updatedAt: Date;
};

export function publishedNewsFromPageRow(row: NewsPageRow): PublishedNewsArticle | null {
  if (row.status === "ARCHIVED" || !row.publishedAt || !row.publishedContent) return null;
  const document = row.publishedContent as { nodes?: Array<{ type?: unknown; content?: unknown }> };
  const node = Array.isArray(document.nodes) ? document.nodes.find((candidate) => candidate?.type === "NEWS_ARTICLE") : undefined;
  const parsed = newsArticleContentSchema.safeParse(node?.content);
  if (!parsed.success || row.slug !== `news-${parsed.data.slug}`) return null;
  return {
    ...parsed.data,
    id: row.id,
    href: newsPublicPathForPageSlug(row.slug),
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
  };
}
