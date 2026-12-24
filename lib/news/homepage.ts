import "server-only";

import type { HomeNewsItem } from "@/components/site/home/HomeNewsInsights";
import type { PageDocument, PageNode } from "@/lib/page-builder/schema";
import { listPublishedNewsArticles, resolveArticlePresentation } from "@/lib/news/repository";
import { NEWS_CATEGORY_LABELS } from "@/lib/news/schema";
import { getNewsSettings } from "@/lib/news/settings-repository";

export async function connectHomepageNews(document: PageDocument): Promise<PageDocument> {
  const hasNews = (nodes: PageNode[]): boolean => nodes.some((node) => node.type === "HOME_NEWS_INSIGHTS" || hasNews(node.children ?? []));
  if (!hasNews(document.nodes)) return document;
  let items: HomeNewsItem[] = [];
  try {
    const [articles, { value: settings }] = await Promise.all([listPublishedNewsArticles(), getNewsSettings()]);
    items = articles.toSorted((a, b) => (a.homeOrder ?? 10000) - (b.homeOrder ?? 10000)).slice(0, 3)
      .map((article, index) => ({
        id: article.id, title: article.title, excerpt: article.excerpt, href: article.href,
        category: resolveArticlePresentation(article, settings).categoryView?.label ?? NEWS_CATEGORY_LABELS[article.category],
        image: article.coverImage, imageAlt: article.coverAlt || article.title,
        featured: index === 0, status: "published",
      }));
  } catch {
    console.error("Homepage news: unable to read live articles.");
  }
  const replaceNews = (nodes: PageNode[]): PageNode[] => nodes.map((node) => {
    if (node.type === "HOME_NEWS_INSIGHTS" && node.content && typeof node.content === "object" && !Array.isArray(node.content)) {
      return { ...node, content: { ...node.content, items, viewAllHref: "/news" } };
    }
    return node.children ? { ...node, children: replaceNews(node.children) } : node;
  });
  return { ...document, nodes: replaceNews(document.nodes) };
}
