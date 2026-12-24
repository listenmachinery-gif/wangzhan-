import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { getNewsIndex, newsCanonical } from "@/lib/news/index-view";
import { getNewsSettings } from "@/lib/news/settings-repository";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { value } = await getNewsSettings();
  const category = value.categories.find((item) => item.slug === slug && item.visible);
  if (!category) notFound();
  return {
    title: category.title || `${category.label} | ZYRON News & Insights`,
    description: category.description || `Read ZYRON articles about ${category.label.toLowerCase()}.`,
    alternates: { canonical: newsCanonical(`/news/category/${slug}`, (await searchParams).page) },
  };
}

export default async function EditorialCategoryPage({ params, searchParams }: Props) {
  return <NewsIndexPage {...await getNewsIndex({ categorySlug: (await params).slug, requestedPage: (await searchParams).page })} />;
}
