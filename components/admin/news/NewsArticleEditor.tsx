"use client";

import Link from "next/link";
import { useState } from "react";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import { NewsBodyEditor } from "@/components/admin/news/NewsBodyEditor";
import { newsArticleContentSchema, type NewsArticleContent, type NewsCategory } from "@/lib/news/schema";

type EditablePage = { id: string; name: string; slug: string; status: string; version: number; draftContent: unknown };
function readContent(page: EditablePage) {
  const document = page.draftContent as { nodes?: Array<{ type?: string; content?: unknown }> };
  return newsArticleContentSchema.parse(document.nodes?.find((node) => node.type === "NEWS_ARTICLE")?.content);
}
function documentFor(content: NewsArticleContent) { return { schemaVersion: 1, renderMode: "REPLACE_LEGACY", nodes: [{ id: "news-article", type: "NEWS_ARTICLE", content }] }; }

export function NewsArticleEditor({ initialPage, mayPublish }: { initialPage: EditablePage; mayPublish: boolean }) {
  const [page, setPage] = useState(initialPage); const [draft, setDraft] = useState(() => readContent(initialPage));
  const [takeaways, setTakeaways] = useState(draft.keyTakeaways.join("\n")); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const input = "mt-1.5 h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm"; const area = "mt-1.5 w-full rounded-lg border border-neutral-300 p-3 text-sm";
  function assembled() {
    return newsArticleContentSchema.parse({
      ...draft,
      keyTakeaways: takeaways.split("\n").map((line) => line.trim()).filter(Boolean),
      blocks: draft.blocks.map((block) => block.type === "bullets"
        ? { ...block, items: block.items.map((line) => line.trim()).filter(Boolean) }
        : block),
    });
  }
  async function save(showMessage = true) {
    const content = assembled(); setBusy(true); setMessage("");
    const response = await fetch(`/api/admin/pages/${page.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: page.version, name: content.title, document: documentFor(content) }) });
    const updated = await response.json(); if (!response.ok) throw new Error(updated.message || "保存失败");
    setPage((current) => ({ ...current, ...updated })); setDraft(content); if (showMessage) setMessage("草稿已保存"); return updated as EditablePage;
  }
  async function runSave() { try { await save(); } catch (cause) { setMessage(cause instanceof Error ? cause.message : "保存失败"); } finally { setBusy(false); } }
  async function publish() { try { const saved = await save(false); const response = await fetch(`/api/admin/pages/${page.id}/publish`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version: saved.version }) }); const updated = await response.json(); if (!response.ok) throw new Error(updated.message || "发布失败"); setPage((current) => ({ ...current, ...updated })); setMessage("文章已发布，前台已更新"); } catch (cause) { setMessage(cause instanceof Error ? cause.message : "发布失败"); } finally { setBusy(false); } }
  function patch<K extends keyof NewsArticleContent>(key: K, value: NewsArticleContent[K]) { setDraft((current) => ({ ...current, [key]: value })); }
  return <div className="space-y-6"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-[#5F9500]">新闻内容管理</p><h1 className="mt-2 text-3xl font-semibold">{draft.title}</h1><p className="mt-2 text-sm text-neutral-500">状态：{page.status} · /news/{draft.slug}</p></div><div className="flex gap-2"><Link href={`/admin/news/${page.id}/preview`} target="_blank" className="rounded-lg border px-4 py-2 text-sm font-semibold">预览已保存草稿</Link><button disabled={busy} onClick={runSave} className="rounded-lg border border-[#80C900] px-4 py-2 text-sm font-semibold">保存草稿</button>{mayPublish ? <button disabled={busy} onClick={publish} className="rounded-lg bg-[#80C900] px-4 py-2 text-sm font-bold text-[#253000]">保存并发布</button> : null}</div></header>{message ? <p role="status" className="rounded-lg bg-neutral-100 px-4 py-3 text-sm">{message}</p> : null}
    <section className="grid gap-5 rounded-xl border bg-white p-6 md:grid-cols-2"><h2 className="text-xl font-semibold md:col-span-2">基本信息</h2><label className="text-sm font-semibold md:col-span-2">标题<input className={input} value={draft.title} onChange={(e) => patch("title", e.target.value)} /></label><label className="text-sm font-semibold md:col-span-2">摘要<textarea className={area} rows={3} value={draft.excerpt} onChange={(e) => patch("excerpt", e.target.value)} /></label><label className="text-sm font-semibold">分类<select className={input} value={draft.category} onChange={(e) => patch("category", e.target.value as NewsCategory)}><option value="MACHINE_EXPERTISE">Machine Expertise</option><option value="PRODUCT_SHIPMENT">Product Shipment</option></select></label><label className="text-sm font-semibold">发布日期<input type="date" className={input} value={draft.publishDate} onChange={(e) => patch("publishDate", e.target.value)} /></label><label className="text-sm font-semibold">作者<input className={input} value={draft.authorName} onChange={(e) => patch("authorName", e.target.value)} /></label><label className="text-sm font-semibold">作者职位<input className={input} value={draft.authorRole} onChange={(e) => patch("authorRole", e.target.value)} /></label><label className="text-sm font-semibold">阅读时间（分钟）<input type="number" min="1" className={input} value={draft.readTimeMinutes} onChange={(e) => patch("readTimeMinutes", Number(e.target.value))} /></label><label className="flex items-center gap-2 pt-7 text-sm font-semibold"><input type="checkbox" checked={draft.featured} onChange={(e) => patch("featured", e.target.checked)} />设为置顶文章</label></section>
    <section className="rounded-xl border bg-white p-6"><h2 className="text-xl font-semibold">封面图片</h2><label className="mt-4 block text-sm font-semibold">图片地址<input className={input} value={draft.coverImage} onChange={(e) => patch("coverImage", e.target.value)} /></label><div className="mt-2"><MediaAssetPicker kind="image" label="从媒体资源选择封面" onSelect={(asset) => setDraft((current) => ({ ...current, coverImage: asset.url, coverAlt: asset.altText || current.coverAlt, seo: { ...current.seo, openGraphImage: asset.url } }))} /></div><label className="mt-4 block text-sm font-semibold">图片 ALT<input className={input} value={draft.coverAlt} onChange={(e) => patch("coverAlt", e.target.value)} /></label></section>
    <section className="rounded-xl border bg-white p-6">
      <h2 className="text-xl font-semibold">文章正文</h2>
      <label className="mt-4 block text-sm font-semibold">关键要点（每行一条）
        <textarea className={area} rows={5} value={takeaways} onChange={(event) => setTakeaways(event.target.value)} />
      </label>
      <NewsBodyEditor blocks={draft.blocks} onChange={(blocks) => patch("blocks", blocks)} />
    </section>
    <section className="grid gap-5 rounded-xl border bg-white p-6 md:grid-cols-2"><h2 className="text-xl font-semibold md:col-span-2">SEO</h2><label className="text-sm font-semibold md:col-span-2">SEO 标题<input className={input} value={draft.seo.title} onChange={(e) => setDraft((c) => ({ ...c, seo: { ...c.seo, title: e.target.value } }))} /></label><label className="text-sm font-semibold md:col-span-2">Meta Description<textarea className={area} rows={3} value={draft.seo.description} onChange={(e) => setDraft((c) => ({ ...c, seo: { ...c.seo, description: e.target.value } }))} /></label><label className="text-sm font-semibold">Canonical<input className={input} value={draft.seo.canonical} readOnly /></label><label className="flex items-center gap-2 pt-7 text-sm font-semibold"><input type="checkbox" checked={draft.seo.robotsIndex} onChange={(e) => setDraft((c) => ({ ...c, seo: { ...c.seo, robotsIndex: e.target.checked } }))} />允许搜索引擎索引</label></section>
  </div>;
}
