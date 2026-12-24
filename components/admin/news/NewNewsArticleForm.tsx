"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { createNewsArticleDocument, newsPageSlug, type NewsCategory } from "@/lib/news/schema";

export function NewNewsArticleForm() {
  const router = useRouter();
  const [title, setTitle] = useState(""); const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<NewsCategory>("MACHINE_EXPERTISE");
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function create() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: title, slug: newsPageSlug(slug), pageType: "NEWS", document: createNewsArticleDocument({ title, slug, category }) }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message || "创建失败");
      router.push(`/admin/news/${data.id}`); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "创建失败"); setBusy(false); }
  }
  const input = "mt-2 h-11 w-full rounded-lg border border-neutral-300 px-3";
  return <div className="max-w-2xl rounded-xl border bg-white p-6 shadow-sm"><div className="space-y-5"><label className="block text-sm font-semibold">文章标题<input className={input} value={title} onChange={(event) => setTitle(event.target.value)} /></label><label className="block text-sm font-semibold">URL Slug<input className={input} value={slug} onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, ""))} placeholder="press-brake-selection-guide" /><span className="mt-1 block text-xs font-normal text-neutral-500">公开网址：/news/{slug || "article-slug"}</span></label><label className="block text-sm font-semibold">分类<select className={input} value={category} onChange={(event) => setCategory(event.target.value as NewsCategory)}><option value="MACHINE_EXPERTISE">Machine Expertise</option><option value="PRODUCT_SHIPMENT">Product Shipment</option></select></label>{error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}<button type="button" disabled={busy || title.trim().length < 2 || !slug} onClick={create} className="rounded-lg bg-[#80C900] px-5 py-3 text-sm font-bold text-[#253000] disabled:opacity-50">{busy ? "正在创建…" : "创建新闻草稿"}</button></div></div>;
}
