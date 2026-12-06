import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProcessExplorer } from "@/components/applications/ProcessExplorer";
import { getApplicationPublicContext, getPreviewApplicationPageByPath, getPublishedApplicationPageByPath } from "@/lib/applications/public-repository";
import { buildApplicationPublicView, buildApplicationSeoMetadata } from "@/lib/applications/public-view";
import { buildApplicationStructuredData, serializeApplicationStructuredData } from "@/lib/applications/structured-data";

export const dynamic = "force-dynamic";
const pathname = "/applications/processes";
async function getPage() { return await getPublishedApplicationPageByPath(pathname) ?? await getPreviewApplicationPageByPath(pathname); }
export async function generateMetadata(): Promise<Metadata> { const page = await getPage(); return page ? buildApplicationSeoMetadata(page) : {}; }

export default async function ProcessesPage() {
  const page = await getPage();
  if (!page) notFound();
  const view = buildApplicationPublicView(page, await getApplicationPublicContext(page));
  return <>{buildApplicationStructuredData(view).map((schema) => <script key={String(schema["@type"])} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeApplicationStructuredData(schema) }} />)}<ProcessExplorer view={view} /></>;
}
