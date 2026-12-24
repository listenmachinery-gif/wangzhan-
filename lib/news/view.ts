import { newsArticleContentSchema, newsPublicPathForPageSlug, type NewsArticleContent } from "@/lib/news/schema";
import { readMinutes, richText, salvageRichDocument } from "@/lib/news/rich-content";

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
  categoryView?: { label: string; href: string };
  authorBio?: string;
  authorLinkedIn?: string;
  authorHref?: string;
};

export function publishedNewsFromPageRow(row: NewsPageRow, preview = false): PublishedNewsArticle | null {
  if (row.status === "ARCHIVED" || !row.publishedAt || !row.publishedContent) return null;
  const document = row.publishedContent as { nodes?: Array<{ type?: unknown; content?: unknown }> };
  const node = Array.isArray(document.nodes) ? document.nodes.find((candidate) => candidate?.type === "NEWS_ARTICLE") : undefined;
  let parsed = newsArticleContentSchema.safeParse(node?.content);
  if (!parsed.success && node?.content && typeof node.content === "object") {
    const raw = node.content as { body?: { version?: unknown; document?: unknown } };
    if (raw.body?.version === 1) {
      const recovered = salvageRichDocument(raw.body.document);
      if (recovered) parsed = newsArticleContentSchema.safeParse({ ...raw, body: { version: 1, document: recovered } });
    }
  }
  if (!parsed.success || row.slug !== `news-${parsed.data.slug}`) return null;
  if (!preview && parsed.data.scheduledAt && Date.parse(parsed.data.scheduledAt) > Date.now()) return null;
  const text = parsed.data.body ? richText(parsed.data.body.document) : parsed.data.blocks.flatMap((block) =>
    "text" in block ? [block.text] : "items" in block ? block.items : [],
  ).join(" ");
  return {
    ...parsed.data,
    readTimeMinutes: readMinutes(text),
    id: row.id,
    href: newsPublicPathForPageSlug(row.slug),
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
  };
}
