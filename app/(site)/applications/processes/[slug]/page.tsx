import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProcessDetail } from "@/components/applications/ProcessDetail";
import { getApplicationPublicContext, getPreviewApplicationPageByPath, getPublishedApplicationPageByPath } from "@/lib/applications/public-repository";
import { buildApplicationPublicView, buildApplicationSeoMetadata } from "@/lib/applications/public-view";
import { buildApplicationStructuredData, serializeApplicationStructuredData } from "@/lib/applications/structured-data";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function getPage(slug: string) { const path = `/applications/processes/${slug}`; return await getPublishedApplicationPageByPath(path) ?? await getPreviewApplicationPageByPath(path); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { slug } = await params; const page = await getPage(slug); return page ? buildApplicationSeoMetadata(page) : {}; }

export default async function ProcessPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();
  const view = buildApplicationPublicView(page, await getApplicationPublicContext(page));
  return <>{buildApplicationStructuredData(view).map((schema) => <script key={String(schema["@type"])} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeApplicationStructuredData(schema) }} />)}<ProcessDetail view={view} /></>;
}
