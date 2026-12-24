import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { getNewsSettings } from "@/lib/news/settings-repository";
import { listPublishedNewsArticles, resolveArticlePresentation } from "@/lib/news/repository";
import { newsCanonical, readNewsPage } from "@/lib/news/index-view";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const { value } = await getNewsSettings();
  const author = value.authors.find((item) => item.id === id && item.visible);
  if (!author) notFound();
  return {
    title: `${author.name} | ZYRON News & Insights`,
    description: author.bio || `Read articles by ${author.name}.`,
    alternates: { canonical: newsCanonical(`/news/author/${id}`, (await searchParams).page) },
  };
}

export default async function ArticlesByAuthor({ params, searchParams }: Props) {
  const { id } = await params;
  const [{ value }, articles] = await Promise.all([getNewsSettings(), listPublishedNewsArticles()]);
  const author = value.authors.find((item) => item.id === id && item.visible);
  if (!author) notFound();
  return <NewsIndexPage
    articles={articles.filter((item) => item.authorId === id).map((item) => resolveArticlePresentation(item, value))}
    activePath={`/news/author/${id}`}
    title={author.name}
    description={author.bio || author.role || `Articles by ${author.name}`}
    page={readNewsPage((await searchParams).page)}
    pageSize={value.pageSize}
  />;
}
