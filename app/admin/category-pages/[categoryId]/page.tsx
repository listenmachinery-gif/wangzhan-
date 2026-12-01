import { notFound, redirect } from "next/navigation";

import { PageBuilder } from "@/components/admin/pages/PageBuilder";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { getAdminCategoryPageContext } from "@/lib/category-page/server-context";
import { parsePageDocument, PageService } from "@/lib/services/page-service";

export const dynamic = "force-dynamic";

export default async function AdminCategoryPageEditor({ params }: { params: Promise<{ categoryId: string }> }) {
  const principal = await requirePermission("page.read");
  const { categoryId } = await params;
  const context = await getAdminCategoryPageContext({ id: categoryId });
  if (!context) notFound();
  const page = await new PageService().getBySlug(principal, `series-${context.category.slug}`);
  if (!page) redirect("/admin/category-pages");
  const productOptions = context.products.map((product) => ({ id: product.id, categoryId: context.category.id, name: product.name, slug: product.slug, summary: product.summary, image: product.image, imageAlt: product.name }));
  const categoryOptions = context.productCategories.map((category) => ({ id: category.id, name: category.name, slug: category.id, status: "PUBLISHED" }));
  return <PageBuilder mode="category" categoryContext={context} page={{ id: page.id, name: page.name, slug: page.slug, status: page.status, version: page.version, document: parsePageDocument(page.draftContent) }} canPublish={can(principal, "page.publish")} categoryOptions={categoryOptions} productOptions={productOptions} />;
}
