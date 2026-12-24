import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsArticlePage } from "@/components/news/NewsArticlePage";
import { getPublishedNewsArticle, listPublishedNewsArticles } from "@/lib/news/repository";
import { NEWS_CATEGORY_LABELS, NEWS_CATEGORY_PATHS } from "@/lib/news/schema";

export const dynamic = "force-dynamic";
const siteUrl = "https://www.zyroncnc.com";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getPublishedNewsArticle((await params).slug);
  if (!article) return {};
  const image = article.seo.openGraphImage || article.coverImage;
  return {
    title: article.seo.title, description: article.seo.description,
    alternates: { canonical: article.seo.canonical }, robots: { index: article.seo.robotsIndex, follow: true },
    openGraph: { type: "article", title: article.seo.title, description: article.seo.description, url: article.seo.canonical, publishedTime: article.publishDate, images: image ? [{ url: image, alt: article.seo.openGraphImageAlt || article.coverAlt || article.title }] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title: article.seo.title, description: article.seo.description, images: image ? [image] : undefined },
  };
}

export default async function NewsArticleRoute({ params }: Props) {
  const article = await getPublishedNewsArticle((await params).slug);
  if (!article) notFound();
  const related = (await listPublishedNewsArticles(article.category)).filter((item) => item.id !== article.id).slice(0, 3);
  const schemas = [
    { "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.excerpt, datePublished: article.publishDate, dateModified: article.updatedAt.toISOString(), author: { "@type": "Organization", name: article.authorName }, publisher: { "@type": "Organization", name: "ZYRON Heavy Industry", url: siteUrl }, mainEntityOfPage: `${siteUrl}${article.href}`, image: article.coverImage ? `${siteUrl}${article.coverImage}` : undefined },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl }, { "@type": "ListItem", position: 2, name: "News", item: `${siteUrl}/news` },
      { "@type": "ListItem", position: 3, name: NEWS_CATEGORY_LABELS[article.category], item: `${siteUrl}${NEWS_CATEGORY_PATHS[article.category]}` }, { "@type": "ListItem", position: 4, name: article.title, item: `${siteUrl}${article.href}` },
    ] },
  ];
  return <>{schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}<NewsArticlePage article={article} relatedArticles={related} /></>;
}
