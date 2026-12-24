import "server-only";

import { notFound, redirect } from "next/navigation";

import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_PATHS, type NewsCategory } from "@/lib/news/schema";
import { listPublishedNewsArticles, resolveArticlePresentation } from "@/lib/news/repository";
import { getNewsSettings } from "@/lib/news/settings-repository";
import type { NewsEditorialCategory } from "@/lib/news/settings";
import type { PublishedNewsArticle } from "@/lib/news/view";

function matchesCategory(article: PublishedNewsArticle, id: string) {
  return article.primaryCategoryId === id || article.categoryIds?.includes(id);
}

export function readNewsPage(value?: string | string[]) {
  const page = typeof value === "string" && /^\d{1,7}$/.test(value) ? Number(value) : 1;
  return Math.max(1, page);
}

export function newsCanonical(path: string, value?: string | string[]) {
  const page = readNewsPage(value);
  return page > 1 ? `${path}?page=${page}` : path;
}

export async function getNewsIndex({
  group, categorySlug, requestedPage,
}: { group?: NewsCategory; categorySlug?: string; requestedPage?: string | string[] } = {}) {
  const [articles, { value: settings }] = await Promise.all([listPublishedNewsArticles(), getNewsSettings()]);
  let category: NewsEditorialCategory | undefined;
  if (categorySlug) {
    category = settings.categories.find((item) => item.slug === categorySlug && item.visible);
    if (!category) notFound();
  }
  const groups = (Object.keys(NEWS_CATEGORY_LABELS) as NewsCategory[]).map((key) => ({
    label: NEWS_CATEGORY_LABELS[key], href: NEWS_CATEGORY_PATHS[key], count: articles.filter((item) => item.category === key).length,
  }));
  const categories = settings.categories.filter((item) => item.visible).toSorted((a, b) => a.order - b.order || a.label.localeCompare(b.label))
    .map((item) => ({ label: item.label, href: `/news/category/${item.slug}`, count: articles.filter((article) => matchesCategory(article, item.id)).length }))
    .filter((tab) => !settings.hideEmptyCategories || tab.count > 0 || tab.href === `/news/category/${categorySlug}`);
  const relevant = category ? articles.filter((item) => matchesCategory(item, category.id))
    : group ? articles.filter((item) => item.category === group) : articles;
  const path = category ? `/news/category/${category.slug}` : group ? NEWS_CATEGORY_PATHS[group] : "/news";
  const page = readNewsPage(requestedPage);
  const max = Math.max(1, Math.ceil((relevant.length - 1) / settings.pageSize));
  if (page > max || (requestedPage !== undefined && requestedPage !== String(page))) redirect(newsCanonical(path, String(Math.min(page, max))));
  return {
    articles: relevant.map((item) => resolveArticlePresentation(item, settings)),
    activeCategory: group, activePath: path, title: category?.label, description: category?.description,
    tabs: [...groups, ...categories], page, pageSize: settings.pageSize,
  };
}
