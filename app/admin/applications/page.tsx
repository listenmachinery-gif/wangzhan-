import Link from "next/link";

import { ApplicationsImportPanel } from "@/components/admin/applications/ApplicationsImportPanel";
import { ApplicationsWorkspace } from "@/components/admin/applications/ApplicationsWorkspace";
import { ApplicationTaxonomyPanel } from "@/components/admin/applications/ApplicationTaxonomyPanel";
import { EquipmentVerificationPanel } from "@/components/admin/applications/EquipmentVerificationPanel";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { ApplicationsContentService } from "@/lib/services/applications-content-service";

export const dynamic = "force-dynamic";

export default async function AdminApplicationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const principal = await requirePermission("page.read");
  const raw = await searchParams;
  const params = Object.fromEntries(Object.entries(raw).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
  const view = ["content", "taxonomy", "equipment", "import"].includes(params.view ?? "") ? params.view! : "content";
  const service = new ApplicationsContentService();
  const [documents, taxonomy, equipment, products] = await Promise.all([
    service.list(principal, { query: params.query || undefined, status: params.status || undefined, entityType: params.entityType || undefined, page: params.page ?? "1", limit: "30" }),
    service.taxonomy(principal, { query: params.taxonomyQuery || undefined, page: params.taxonomyPage ?? "1", limit: "30" }),
    service.equipment(principal, { query: params.equipmentQuery || undefined, verificationStatus: params.verificationStatus || undefined, page: params.equipmentPage ?? "1", limit: "30" }),
    db.product.findMany({ where: { status: "PUBLISHED", publishedAt: { not: null } }, select: { id: true, name: true, slug: true, models: { select: { id: true, name: true, active: true }, orderBy: { position: "asc" } } }, orderBy: { name: "asc" }, take: 500 }),
  ]);
  const serialized = JSON.parse(JSON.stringify({ documents, taxonomy, equipment, products }));
  const tabs = [["content", "页面内容"], ["taxonomy", "分类数据"], ["equipment", "设备核验"], ["import", "导入与对账"]];
  return <div className="space-y-6">
    <header><p className="text-sm font-semibold text-[#5F9500]">内容与工程数据</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Applications 应用中心</h1><p className="mt-2 max-w-4xl text-sm leading-6 text-neutral-600">统一管理 22 个行业、产品应用、14 类工序、解决方案、页面图片、文案和 SEO。候选设备完成真实目录核验前不会显示为 ZYRON 在售型号。</p></header>
    <nav aria-label="Applications 管理视图" className="flex flex-wrap gap-2 border-b border-admin-border">{tabs.map(([id, label]) => <Link key={id} href={`/admin/applications?view=${id}`} aria-current={view === id ? "page" : undefined} className={`border-b-2 px-4 py-3 text-sm font-semibold ${view === id ? "border-ignition text-admin-ink" : "border-transparent text-admin-muted hover:text-admin-ink"}`}>{label}</Link>)}</nav>
    {view === "content" ? <ApplicationsWorkspace initial={serialized.documents} filters={params} canWrite={can(principal, "page.write")} canPublish={can(principal, "page.publish")} /> : null}
    {view === "taxonomy" ? <ApplicationTaxonomyPanel result={serialized.taxonomy} /> : null}
    {view === "equipment" ? <EquipmentVerificationPanel initial={serialized.equipment} products={serialized.products} canWrite={can(principal, "page.write")} /> : null}
    {view === "import" ? <ApplicationsImportPanel counts={serialized.taxonomy.counts} /> : null}
  </div>;
}
