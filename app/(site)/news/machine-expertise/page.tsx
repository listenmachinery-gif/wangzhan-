import type { Metadata } from "next";
import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { listPublishedNewsArticles } from "@/lib/news/repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Machine Expertise | ZYRON", description: "Read practical ZYRON machine expertise for equipment selection, operation and sheet metal production planning.", alternates: { canonical: "/news/machine-expertise" } };
export default async function MachineExpertiseNewsPage() { return <NewsIndexPage articles={await listPublishedNewsArticles("MACHINE_EXPERTISE")} activeCategory="MACHINE_EXPERTISE" />; }
