import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { NewsArticlePage } from "@/components/news/NewsArticlePage";
import { getNewsHistoricalTarget, getPublishedNewsArticle, listPublishedNewsArticles, relatedNewsArticles, resolveArticlePresentation } from "@/lib/news/repository";
import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_PATHS } from "@/lib/news/schema";

import { getNewsSettings } from "@/lib/news/settings-repository";
import { richProductIds } from "@/lib/news/rich-content";
import { listNewsProductOptions } from "@/lib/news/product-options";

export const dynamic = "force-dynamic";
const siteUrl = "https://www.zyroncnc.com";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getPublishedNewsArticle((await params).slug);
  if (!article) return {};
  const image = article.seo.openGraphImage || article.coverImage;
  const socialTitle = article.seo.openGraphTitle || article.seo.title;
  const socialDescription = article.seo.openGraphDescription || article.seo.description;
  return {
    title: article.seo.title, description: article.seo.description,
    alternates: { canonical: article.seo.canonical }, robots: { index: article.seo.robotsIndex, follow: true },
    openGraph: { type: "article", title: socialTitle, description: socialDescription, url: article.seo.canonical, publishedTime: article.publishDate, images: image ? [{ url: image, alt: article.seo.openGraphImageAlt || article.coverAlt || article.title }] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title: socialTitle, description: socialDescription, images: image ? [image] : undefined },
  };
}

export default async function NewsArticleRoute({ params }: Props) {
  const { slug } = await params;
  const item = await getPublishedNewsArticle(slug);
  if (!item) {
    const target = await getNewsHistoricalTarget(slug);
    if (target) permanentRedirect(target);
    notFound();
  }
  const [all, { value: settings }, products] = await Promise.all([
    listPublishedNewsArticles(), getNewsSettings(),
    listNewsProductOptions([...new Set([...(item.relatedProductIds ?? []), ...(item.body ? richProductIds(item.body.document) : [])])]),
  ]);
  const article = resolveArticlePresentation(item, settings);
  const index = all.findIndex((entry) => entry.id === article.id);
  const previous = index >= 0 ? all[index + 1] : undefined;
  const next = index > 0 ? all[index - 1] : undefined;
  const related = relatedNewsArticles(article, all).map((entry) => resolveArticlePresentation(entry, settings));
  const schemas = [
    { "@context": "https://schema.org", "@type": article.category === "PRODUCT_SHIPMENT" ? "NewsArticle" : "BlogPosting", headline: article.title, description: article.excerpt, datePublished: article.publishDate, dateModified: article.publishedAt.toISOString(), author: article.authorName ? { "@type": article.authorId ? "Person" : "Organization", name: article.authorName } : undefined, publisher: { "@type": "Organization", name: "ZYRON Heavy Industry", url: siteUrl }, mainEntityOfPage: `${siteUrl}${article.href}`, image: article.coverImage ? `${siteUrl}${article.coverImage}` : undefined },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl }, { "@type": "ListItem", position: 2, name: "News", item: `${siteUrl}/news` },
      { "@type": "ListItem", position: 3, name: article.categoryView?.label ?? NEWS_CATEGORY_LABELS[article.category], item: `${siteUrl}${article.categoryView?.href ?? NEWS_CATEGORY_PATHS[article.category]}` }, { "@type": "ListItem", position: 4, name: article.title, item: `${siteUrl}${article.href}` },
    ] },
  ];
  return <>{schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}<NewsArticlePage article={article} relatedArticles={related} products={products} previous={previous} next={next} /></>;
}
