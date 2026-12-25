import { notFound } from "next/navigation";

import { NewsArticleEditor } from "@/components/admin/news/NewsArticleEditor";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { PageService } from "@/lib/services/page-service";
import { listNewsProductOptions } from "@/lib/news/product-options";
import { listPublishedNewsArticles } from "@/lib/news/repository";
import { getNewsSettings } from "@/lib/news/settings-repository";

export const dynamic = "force-dynamic";
export default async function EditNewsArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const principal = await requirePermission("page.write"); const page = await new PageService().get(principal, (await params).id);
  if (page.pageType !== "NEWS" || !page.slug.startsWith("news-")) notFound();
  const [products, articles, settings] = await Promise.all([listNewsProductOptions(), listPublishedNewsArticles(), getNewsSettings()]);
  return <NewsArticleEditor mayPublish={can(principal, "page.publish")}
    products={products.map(({ id, name }) => ({ id, name }))}
    articles={articles.filter((article) => article.id !== page.id).map(({ id, title }) => ({ id, title }))}
    settings={settings.value}
    initialPage={{ id: page.id, name: page.name, slug: page.slug, status: page.status, version: page.version, draftContent: page.draftContent, publishedAt: page.publishedAt?.toISOString() ?? null }} />;
}
