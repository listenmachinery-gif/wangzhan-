import type { Metadata } from "next";
import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { listPublishedNewsArticles } from "@/lib/news/repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Product Shipment News | ZYRON", description: "See verified ZYRON machinery shipment news and global delivery updates.", alternates: { canonical: "/news/product-shipment" } };
export default async function ProductShipmentNewsPage() { return <NewsIndexPage articles={await listPublishedNewsArticles("PRODUCT_SHIPMENT")} activeCategory="PRODUCT_SHIPMENT" />; }
