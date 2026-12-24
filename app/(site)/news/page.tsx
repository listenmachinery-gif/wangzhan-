import type { Metadata } from "next";
import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { getNewsIndex, newsCanonical } from "@/lib/news/index-view";
import { overlayPublishedSeo } from "@/lib/repositories/seo-repository";

export const dynamic = "force-dynamic";

const fallbackMetadata: Metadata = {
  title: "News & Machine Expertise | ZYRON",
  description: "Explore ZYRON product shipment updates and practical machine expertise for sheet metal production.",
  alternates: {
    canonical: "/news",
  },
};

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props) {
  const metadata = await overlayPublishedSeo("/news", fallbackMetadata);
  const canonical = newsCanonical("/news", (await searchParams).page);
  return canonical === "/news" ? metadata : { ...metadata, alternates: { ...metadata.alternates, canonical } };
}

export default async function NewsPage({ searchParams }: Props) {
  return <NewsIndexPage {...await getNewsIndex({ requestedPage: (await searchParams).page })} />;
}
