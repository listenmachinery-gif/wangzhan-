"use client";

import Link from "next/link";
import { useState } from "react";

export type CategoryPageListItem = {
  id: string;
  slug: string;
  name: string;
  productCount: number;
  page: { id: string; status: string; version: number; updatedAt: string } | null;
};

export function CategoryPageList({ items, canWrite }: { items: CategoryPageListItem[]; canWrite: boolean }) {
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  async function initialize(categoryId: string) {
    setBusyId(categoryId);
    setMessage("");
    try {
      const response = await fetch("/api/admin/category-pages", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ categoryId }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? "初始化失败");
      window.location.assign(`/admin/category-pages/${categoryId}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "初始化失败");
    } finally {
      setBusyId("");
    }
  }
  return <div><div className="overflow-hidden rounded-admin border border-neutral-200 bg-white shadow-admin-sm"><table className="min-w-full text-left text-sm"><thead className="bg-neutral-50 text-xs text-neutral-500"><tr><th className="px-5 py-3">产品类目</th><th className="px-5 py-3">产品数</th><th className="px-5 py-3">页面状态</th><th className="px-5 py-3">版本</th><th className="px-5 py-3 text-right">操作</th></tr></thead><tbody>{items.map((item) => <tr key={item.id} data-testid="category-page-row" className="border-t border-neutral-100"><td className="px-5 py-4"><p className="font-semibold">{item.name}</p><p className="mt-1 text-xs text-neutral-500">/products/series/{item.slug}</p></td><td className="px-5 py-4">{item.productCount}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.page?.status === "PUBLISHED" ? "bg-lime-100 text-lime-800" : "bg-amber-100 text-amber-800"}`}>{item.page ? (item.page.status === "PUBLISHED" ? "已发布" : "草稿") : "未初始化"}</span></td><td className="px-5 py-4">{item.page ? `v${item.page.version}` : "—"}</td><td className="px-5 py-4 text-right">{item.page ? <Link aria-label={`编辑 ${item.name}`} href={`/admin/category-pages/${item.id}`} className="font-semibold text-[#5F9500]">打开设计器</Link> : canWrite ? <button type="button" disabled={busyId === item.id} aria-label={`初始化 ${item.name}`} onClick={() => void initialize(item.id)} className="rounded-admin-sm bg-[#76B900] px-3 py-2 text-xs font-semibold disabled:opacity-50">{busyId === item.id ? "初始化中…" : "初始化页面"}</button> : <span className="text-xs text-neutral-400">需要编辑权限</span>}</td></tr>)}</tbody></table></div>{message ? <p role="alert" className="mt-3 text-sm text-red-700">{message}</p> : null}</div>;
}
