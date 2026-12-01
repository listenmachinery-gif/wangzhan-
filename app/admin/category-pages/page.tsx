import { CategoryPageList } from "@/components/admin/category-pages/CategoryPageList";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { PageService } from "@/lib/services/page-service";

export const dynamic = "force-dynamic";

export default async function AdminCategoryPagesPage() {
  const principal = await requirePermission("page.read");
  const [categories, pages] = await Promise.all([
    db.productCategory.findMany({ select: { id: true, slug: true, name: true, _count: { select: { products: true } } }, orderBy: [{ position: "asc" }, { name: "asc" }] }),
    new PageService().list(principal),
  ]);
  const pageBySlug = new Map(pages.filter((page) => page.pageType === "CATEGORY").map((page) => [page.slug, page]));
  const items = categories.map((category) => {
    const page = pageBySlug.get(`series-${category.slug}`);
    return {
      id: category.id,
      slug: category.slug,
      name: category.name,
      productCount: category._count.products,
      page: page ? { id: page.id, status: page.status, version: page.version, updatedAt: page.updatedAt.toISOString() } : null,
    };
  });
  return <div className="space-y-6"><header><p className="text-sm font-semibold text-[#5F9500]">Products / Category Pages</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">产品类目页面</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-600">八个产品类目共用同一套 12 模块模板，每个类目拥有独立草稿、预览、发布和版本历史。</p></header><CategoryPageList items={items} canWrite={can(principal, "page.write")} /></div>;
}
