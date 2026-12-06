import Link from "next/link";

import type { ApplicationContentDocument } from "@/lib/applications/content-schema";

export type ApplicationsListRecord = {
  id: string;
  key: string;
  entityType: string;
  entityId: string;
  locale: string;
  pathname: string;
  draftContent: ApplicationContentDocument;
  publishedContent?: ApplicationContentDocument | null;
  status: string;
  version: number;
  publishedVersion: number | null;
  publishedAt: string | Date | null;
  coverMediaId: string | null;
  updatedAt: string | Date;
  versions?: Array<{ id: string; version: number; action: string; createdAt: string | Date }>;
};

export type ApplicationsListResult = {
  items: ApplicationsListRecord[];
  total: number;
  page: number;
  limit: number;
  pages: number;
};

const typeLabels: Record<string, string> = {
  HUB: "应用中心", INDUSTRY_DIRECTORY: "行业目录", INDUSTRY: "行业页", PRODUCT: "产品应用页",
  PROCESS_DIRECTORY: "工序目录", PROCESS: "工序页", SOLUTION: "解决方案",
};

function pageHref(page: number, filters: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
  params.set("page", String(page));
  return `/admin/applications?${params.toString()}`;
}

export function ApplicationsWorkspace({ initial, filters = {}, canWrite, canPublish }: {
  initial: ApplicationsListResult;
  filters?: Record<string, string | undefined>;
  canWrite: boolean;
  canPublish: boolean;
}) {
  return <div className="space-y-5">
    <form className="grid gap-3 rounded-admin-lg border border-admin-border bg-white p-5 shadow-admin-sm md:grid-cols-4">
      <label className="grid gap-1.5 text-xs font-semibold text-admin-muted md:col-span-2">搜索内容
        <input name="query" defaultValue={filters.query ?? ""} placeholder="标题、路径或内容键" className="h-10 rounded-admin-sm border border-admin-border px-3 text-sm outline-none focus:border-ignition focus:ring-2 focus:ring-ignition/15" />
      </label>
      <label className="grid gap-1.5 text-xs font-semibold text-admin-muted">页面类型
        <select name="entityType" defaultValue={filters.entityType ?? ""} className="h-10 rounded-admin-sm border border-admin-border px-3 text-sm"><option value="">全部类型</option>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      </label>
      <label className="grid gap-1.5 text-xs font-semibold text-admin-muted">状态
        <select name="status" defaultValue={filters.status ?? ""} className="h-10 rounded-admin-sm border border-admin-border px-3 text-sm"><option value="">全部状态</option><option value="DRAFT">草稿</option><option value="PUBLISHED">已发布</option><option value="ARCHIVED">已归档</option></select>
      </label>
      <div className="flex justify-end gap-2 md:col-span-4"><Link href="/admin/applications" className="inline-flex h-10 items-center rounded-admin-sm border border-admin-border px-4 text-sm font-semibold">重置</Link><button className="h-10 rounded-admin-sm bg-graphite-950 px-5 text-sm font-semibold text-white">筛选</button></div>
    </form>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold text-admin-ink">{initial.total} 条内容</p><p className="text-sm text-admin-muted">第 {initial.page} / {initial.pages} 页 · 每页 {initial.limit} 条</p></div>
    <div className="overflow-hidden rounded-admin-lg border border-admin-border bg-white shadow-admin-sm">
      {initial.items.length === 0 ? <div className="px-6 py-16 text-center"><p className="font-semibold">没有符合条件的内容</p><p className="mt-2 text-sm text-admin-muted">调整搜索条件后重试。</p></div> : <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-admin-canvas text-xs text-admin-muted"><tr><th className="px-5 py-3">页面</th><th className="px-5 py-3">类型</th><th className="px-5 py-3">状态</th><th className="px-5 py-3">版本</th><th className="px-5 py-3">最后更新</th><th className="px-5 py-3 text-right">操作</th></tr></thead><tbody className="divide-y divide-admin-border">{initial.items.map((item) => <tr key={item.id}><td className="px-5 py-4"><p className="font-semibold text-admin-ink">{item.draftContent.title}</p><p className="mt-1 text-xs text-admin-muted">{item.pathname}</p></td><td className="px-5 py-4">{typeLabels[item.entityType] ?? item.entityType}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "PUBLISHED" ? "bg-lime-100 text-lime-800" : "bg-neutral-100 text-neutral-700"}`}>{item.status === "PUBLISHED" ? "已发布" : item.status === "ARCHIVED" ? "已归档" : "草稿"}</span></td><td className="px-5 py-4 text-admin-muted">草稿 v{item.version}{item.publishedVersion ? ` · 线上 v${item.publishedVersion}` : ""}</td><td className="px-5 py-4 text-admin-muted">{new Date(item.updatedAt).toLocaleDateString("zh-CN")}</td><td className="px-5 py-4 text-right"><Link aria-label={`编辑 ${item.draftContent.title}`} href={`/admin/applications/content/${item.id}`} className="font-semibold text-ignition">{canWrite || canPublish ? "编辑" : "查看"}</Link></td></tr>)}</tbody></table></div>}
    </div>
    <nav aria-label="分页" className="flex items-center justify-end gap-2"><Link aria-disabled={initial.page <= 1} href={pageHref(Math.max(1, initial.page - 1), filters)} className={`rounded-admin-sm border px-4 py-2 text-sm font-semibold ${initial.page <= 1 ? "pointer-events-none opacity-40" : ""}`}>上一页</Link><Link aria-disabled={initial.page >= initial.pages} href={pageHref(Math.min(initial.pages, initial.page + 1), filters)} className={`rounded-admin-sm border px-4 py-2 text-sm font-semibold ${initial.page >= initial.pages ? "pointer-events-none opacity-40" : ""}`}>下一页</Link></nav>
  </div>;
}
