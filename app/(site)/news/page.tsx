import type { Metadata } from "next";
import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { listPublishedNewsArticles } from "@/lib/news/repository";
import { overlayPublishedSeo } from "@/lib/repositories/seo-repository";

export const dynamic = "force-dynamic";

const fallbackMetadata: Metadata = {
  title: "News & Machine Expertise | ZYRON",
  description: "Explore ZYRON product shipment updates and practical machine expertise for sheet metal production.",
  alternates: {
    canonical: "/news",
  },
};

export function generateMetadata() {
  return overlayPublishedSeo("/news", fallbackMetadata);
}

export default async function NewsPage() {
  return <NewsIndexPage articles={await listPublishedNewsArticles()} />;
}
