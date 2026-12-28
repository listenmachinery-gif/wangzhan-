import { materializeLaserDocument } from "@/lib/product-detail/zys-content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { materializePremiumShearDocument } from "@/lib/product-detail/premium-shear-content";
import { PageRenderer } from "@/components/page-builder/PageRenderer";
import { CategoryPageTemplate } from "@/components/category-page/CategoryPageTemplate";
import { requirePermission } from "@/lib/auth/guards";
import { getAdminCategoryPageContext } from "@/lib/category-page/server-context";
import { parsePageDocument, PageNotFoundError, PageService } from "@/lib/services/page-service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PageDraftPreview({ params }: { params: Promise<{ id: string }> }) {
  const principal = await requirePermission("page.read");
  const { id } = await params;
  try {
    const page = await new PageService().get(principal, id);
    const document = materializeLaserDocument(materializePremiumShearDocument(parsePageDocument(page.draftContent)));
    const context = page.slug.startsWith("series-") ? await getAdminCategoryPageContext({ slug: page.slug.slice("series-".length) }) : null;
    return <div className="-m-4 bg-white sm:-m-6 lg:-m-8"><div className="border-b bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-900">草稿预览 · 不会被搜索引擎收录 · {page.name} v{page.version}</div>{context ? <CategoryPageTemplate document={document} context={context} /> : <PageRenderer document={document} />}</div>;
  }
  catch (error) { if (error instanceof PageNotFoundError) notFound(); throw error; }
}
