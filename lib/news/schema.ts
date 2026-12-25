import { z } from "zod";

import type { PageDocument } from "@/lib/page-builder/schema";
import { newsRichBodySchema } from "@/lib/news/rich-content";

export const NEWS_CATEGORIES = ["PRODUCT_SHIPMENT", "MACHINE_EXPERTISE"] as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  PRODUCT_SHIPMENT: "Product Shipment",
  MACHINE_EXPERTISE: "Machine Expertise",
};

export const NEWS_CATEGORY_PATHS: Record<NewsCategory, string> = {
  PRODUCT_SHIPMENT: "/news/product-shipment",
  MACHINE_EXPERTISE: "/news/machine-expertise",
};

const slugSchema = z.string().trim().min(1).max(155).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const articleSlugSchema = slugSchema.refine(
  (slug) => !Object.values(NEWS_CATEGORY_PATHS).includes(`/news/${slug}`),
  "This URL is reserved for a news category.",
);
const plainText = (maximum = 20_000) => z.string().trim().min(1).max(maximum).refine(
  (value) => !/<\/?script\b/i.test(value),
  "Executable markup is not allowed.",
);
const mediaPath = z.string().trim().max(2_048).refine(
  (value) => value === "" || (value.startsWith("/") && !value.startsWith("//")),
  "Media must use a site-relative path.",
);

const paragraphBlock = z.object({ id: slugSchema, type: z.literal("paragraph"), text: plainText() }).strict();
const heading2Block = z.object({ id: slugSchema, type: z.literal("heading2"), text: plainText(240) }).strict();
const heading3Block = heading2Block.extend({ type: z.literal("heading3") });
const imageBlock = z.object({ id: slugSchema, type: z.literal("image"), src: mediaPath.refine(Boolean), alt: plainText(240), caption: z.string().trim().max(500).default("") }).strict();
const listBlock = z.object({ id: slugSchema, type: z.literal("bullets"), items: z.array(plainText(1_000)).min(1).max(30) }).strict();
const quoteBlock = z.object({ id: slugSchema, type: z.literal("quote"), text: plainText(2_000), attribution: z.string().trim().max(240).default("") }).strict();
const calloutBlock = z.object({ id: slugSchema, type: z.literal("callout"), title: plainText(240), text: plainText(2_000) }).strict();

export const newsArticleBlockSchema = z.discriminatedUnion("type", [
  paragraphBlock,
  heading2Block,
  heading3Block,
  imageBlock,
  listBlock,
  quoteBlock,
  calloutBlock,
]);

export type NewsArticleBlock = z.infer<typeof newsArticleBlockSchema>;

export const newsArticleContentSchema = z.object({
  slug: articleSlugSchema,
  category: z.enum(NEWS_CATEGORIES),
  title: plainText(240),
  excerpt: plainText(800),
  coverImage: mediaPath,
  coverAlt: z.string().trim().max(240).default(""),
  authorName: plainText(120),
  authorRole: z.string().trim().max(160).default(""),
  publishDate: z.iso.date(),
  readTimeMinutes: z.number().int().min(1).max(240),
  featured: z.boolean(),
  keyTakeaways: z.array(plainText(1_000)).max(12),
  blocks: z.array(newsArticleBlockSchema).min(1).max(100),
  body: newsRichBodySchema.optional(),
  display: z.object({
    cover: z.boolean().optional(),
    toc: z.boolean().optional(),
    tocH4: z.boolean().optional(),
    takeaways: z.boolean().optional(),
    takeawaysTitle: z.string().trim().max(120).optional(),
    author: z.boolean().optional(),
    readingTime: z.boolean().optional(),
    related: z.boolean().optional(),
    products: z.boolean().optional(),
    cta: z.boolean().optional(),
    sidebarInquiry: z.boolean().optional(),
    coverRatio: z.enum(["16:9", "3:2", "original"]).optional(),
    coverFocusX: z.number().int().min(0).max(100).optional(),
    coverFocusY: z.number().int().min(0).max(100).optional(),
  }).strict().optional(),
  featuredOrder: z.number().int().min(0).max(9999).optional(),
  homeOrder: z.number().int().min(0).max(9999).optional(),
  scheduledAt: z.iso.datetime().optional(),
  slugHistory: z.array(articleSlugSchema).max(50).optional(),
  relatedProductIds: z.array(z.string().min(1).max(160)).max(20).optional(),
  relatedArticleIds: z.array(z.string().min(1).max(160)).max(20).optional(),
  authorAvatar: mediaPath.optional(),
  authorId: z.string().max(160).optional(),
  primaryCategoryId: z.string().max(160).optional(),
  categoryIds: z.array(z.string().max(160)).max(20).optional(),
  tagIds: z.array(z.string().max(160)).max(25).optional(),
  seo: z.object({
    title: plainText(120),
    description: plainText(320),
    canonical: z.string().trim().regex(/^\/news\/[a-z0-9]+(?:-[a-z0-9]+)*$/),
    robotsIndex: z.boolean(),
    openGraphImage: mediaPath,
    openGraphImageAlt: z.string().trim().max(240).default(""),
    openGraphTitle: z.string().trim().max(120).optional(),
    openGraphDescription: z.string().trim().max(320).optional(),
  }).strict(),
}).strict().superRefine((article, ctx) => {
  if (article.seo.canonical !== `/news/${article.slug}`) {
    ctx.addIssue({ code: "custom", path: ["seo", "canonical"], message: "Canonical must match the article URL." });
  }
  if (new Set(article.blocks.map((block) => block.id)).size !== article.blocks.length) {
    ctx.addIssue({ code: "custom", path: ["blocks"], message: "Article block IDs must be unique." });
  }
});

export type NewsArticleContent = z.infer<typeof newsArticleContentSchema>;

export function readNewsArticleDocument(document: unknown) {
  const nodes = (document as { nodes?: unknown } | null)?.nodes;
  if (!Array.isArray(nodes)) return null;
  const parsed = newsArticleContentSchema.safeParse(nodes.find((node) => node?.type === "NEWS_ARTICLE")?.content);
  return parsed.success ? parsed.data : null;
}

export function newsPageSlug(publicSlug: string) {
  return `news-${articleSlugSchema.parse(publicSlug)}`;
}

export function newsPublicPathForPageSlug(pageSlug: string) {
  return pageSlug.startsWith("news-") ? `/news/${pageSlug.slice(5)}` : "/news";
}

export function createNewsArticleDocument(input: { title: string; slug: string; category: NewsCategory }): PageDocument {
  const slug = articleSlugSchema.parse(input.slug);
  const today = new Date().toISOString().slice(0, 10);
  const categoryLabel = NEWS_CATEGORY_LABELS[input.category];
  const content = {
    slug,
    category: input.category,
    title: input.title.trim(),
    excerpt: `Add a concise summary for this ${categoryLabel.toLowerCase()} article.`,
    coverImage: "",
    coverAlt: "",
    authorName: "ZYRON Technical Team",
    authorRole: "",
    publishDate: today,
    readTimeMinutes: 5,
    featured: false,
    keyTakeaways: [],
    blocks: [{ id: "introduction", type: "paragraph", text: "Write the article introduction here." }],
    seo: {
      title: `${input.title.trim().slice(0, 112)} | ZYRON`,
      description: `Read ${input.title.trim()} from ZYRON Heavy Industry.`,
      canonical: `/news/${slug}`,
      robotsIndex: true,
      openGraphImage: "",
      openGraphImageAlt: "",
    },
  } satisfies NewsArticleContent;
  return {
    schemaVersion: 1,
    renderMode: "REPLACE_LEGACY",
    nodes: [{ id: "news-article", type: "NEWS_ARTICLE", content }],
  };
}
