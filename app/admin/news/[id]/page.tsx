import { notFound } from "next/navigation";

import { NewsArticleEditor } from "@/components/admin/news/NewsArticleEditor";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { PageService } from "@/lib/services/page-service";

export const dynamic = "force-dynamic";
export default async function EditNewsArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const principal = await requirePermission("page.write"); const page = await new PageService().get(principal, (await params).id);
  if (page.pageType !== "NEWS" || !page.slug.startsWith("news-")) notFound();
  return <NewsArticleEditor mayPublish={can(principal, "page.publish")} initialPage={{ id: page.id, name: page.name, slug: page.slug, status: page.status, version: page.version, draftContent: page.draftContent }} />;
}
