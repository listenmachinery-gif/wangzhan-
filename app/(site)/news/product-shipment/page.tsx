import type { Metadata } from "next";
import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { getNewsIndex, newsCanonical } from "@/lib/news/index-view";

export const dynamic = "force-dynamic";
const metadata: Metadata = { title: "Product Shipment News | ZYRON", description: "See verified ZYRON machinery shipment news and global delivery updates.", alternates: { canonical: "/news/product-shipment" } };
type Props = { searchParams: Promise<{ page?: string | string[] }> };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { ...metadata, alternates: { canonical: newsCanonical("/news/product-shipment", (await searchParams).page) } };
}
export default async function ProductShipmentNewsPage({ searchParams }: Props) {
  return <NewsIndexPage {...await getNewsIndex({ group: "PRODUCT_SHIPMENT", requestedPage: (await searchParams).page })} />;
}
