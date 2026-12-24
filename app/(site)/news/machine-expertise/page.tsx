import type { Metadata } from "next";
import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { getNewsIndex, newsCanonical } from "@/lib/news/index-view";

export const dynamic = "force-dynamic";
const metadata: Metadata = { title: "Machine Expertise | ZYRON", description: "Read practical ZYRON machine expertise for equipment selection, operation and sheet metal production planning.", alternates: { canonical: "/news/machine-expertise" } };
type Props = { searchParams: Promise<{ page?: string | string[] }> };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { ...metadata, alternates: { canonical: newsCanonical("/news/machine-expertise", (await searchParams).page) } };
}
export default async function MachineExpertiseNewsPage({ searchParams }: Props) {
  return <NewsIndexPage {...await getNewsIndex({ group: "MACHINE_EXPERTISE", requestedPage: (await searchParams).page })} />;
}
