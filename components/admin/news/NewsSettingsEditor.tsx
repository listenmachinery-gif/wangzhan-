"use client";

import Link from "next/link";
import { useState } from "react";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import { NEWS_PAGE_SIZES, type NewsSettings } from "@/lib/news/settings";

const field = "block w-full rounded border border-neutral-300 p-2";
const button = "rounded border border-neutral-300 px-3 py-2 text-sm font-semibold";
type Mode = "categories" | "tags" | "authors" | "settings";
const tabs: Record<Mode, string> = { categories: "分类", tags: "标签", authors: "作者", settings: "新闻设置" };
const id = () => crypto.randomUUID();

export function NewsSettingsEditor({ initial, version: initialVersion }: { initial: NewsSettings; version: number }) {
  const [value, setValue] = useState(initial);
  const [version, setVersion] = useState(initialVersion);
  const [mode, setMode] = useState<Mode>("categories");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function change<K extends keyof NewsSettings>(key: K, value: NewsSettings[K]) {
    setValue((current) => ({ ...current, [key]: value }));
    setMessage("");
  }
  async function save() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/news/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version, value }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "保存失败。");
      setVersion(data.version); setValue(data.value); setMessage("新闻设置已保存。");
    } catch (error) { setMessage(error instanceof Error ? error.message : "保存失败。"); }
    finally { setBusy(false); }
  }

  const namedMode = mode === "categories" || mode === "tags" ? mode : null;
  return <div className="space-y-6">
    <header><Link href="/admin/news" className="text-sm font-semibold text-[#426600]">← 返回文章</Link><h1 className="mt-2 text-3xl font-bold">新闻配置</h1></header>
    <div className="flex flex-wrap gap-2">
      {Object.entries(tabs).map(([key, label]) => <button type="button" key={key} className={`${button} ${mode === key ? "bg-[#e9f5d1]" : "bg-white"}`} aria-pressed={mode === key} onClick={() => setMode(key as Mode)}>{label}</button>)}
      <Link className={button} href="/admin/media">媒体资源</Link>
    </div>
    <fieldset disabled={busy} className="space-y-4">
      {namedMode ? <>
        {value[namedMode].map((entry, index) => {
          const update = (patch: Partial<typeof entry>) => {
            const updated = value[namedMode].map((row, i) => i === index ? { ...row, ...patch } : row);
            setValue((current) => ({ ...current, [namedMode]: updated }));
          };
          return <div key={entry.id} className="grid gap-3 rounded-lg border bg-white p-4 sm:grid-cols-2">
            <label>名称<input className={field} value={entry.label} onChange={(e) => update({ label: e.target.value })} /></label>
            <label>Slug<input className={field} value={entry.slug} onChange={(e) => update({ slug: e.target.value })} /></label>
            <label>显示顺序<input className={field} type="number" min="0" value={entry.order} onChange={(e) => update({ order: Number(e.target.value) })} /></label>
            <label className="self-center"><input type="checkbox" checked={entry.visible} onChange={(e) => update({ visible: e.target.checked })} /> 前台显示</label>
            {"title" in entry && "description" in entry ? <>
              <label>SEO 标题<input className={field} value={entry.title} onChange={(e) => update({ title: e.target.value })} /></label>
              <label>SEO 描述<textarea className={field} value={entry.description} onChange={(e) => update({ description: e.target.value })} /></label>
            </> : null}
            <button type="button" className={`${button} w-fit text-red-700`} onClick={() => setValue((current) => ({ ...current, [namedMode]: current[namedMode].filter((row) => row.id !== entry.id) }))}>移除</button>
          </div>;
        })}
        <button type="button" className={button} onClick={() => {
          const base = { id: id(), label: "", slug: "", visible: true, order: value[namedMode].length };
          if (namedMode === "categories") change("categories", [...value.categories, { ...base, title: "", description: "" }]);
          else change("tags", [...value.tags, base]);
        }}>新增{tabs[namedMode]}</button>
      </> : null}
      {mode === "authors" ? <>
        {value.authors.map((author) => {
          const update = (patch: Partial<typeof author>) => change("authors", value.authors.map((row) => row.id === author.id ? { ...row, ...patch } : row));
          return <div key={author.id} className="grid gap-3 rounded-lg border bg-white p-4 sm:grid-cols-2">
            {([["name", "姓名"], ["role", "职位"], ["avatar", "头像地址"], ["linkedin", "LinkedIn"]] as const).map(([key, label]) => <label key={key}>{label}<input className={field} value={author[key]} onChange={(e) => update({ [key]: e.target.value })} /></label>)}
            <MediaAssetPicker kind="image" label="从媒体库选择头像" onSelect={(asset) => update({ avatar: asset.url })} />
            <label><input type="checkbox" checked={author.visible} onChange={(e) => update({ visible: e.target.checked })} /> 前台显示</label>
            <label className="sm:col-span-2">简介<textarea className={field} value={author.bio} onChange={(e) => update({ bio: e.target.value })} /></label>
            <button type="button" className={`${button} w-fit text-red-700`} onClick={() => change("authors", value.authors.filter((row) => row.id !== author.id))}>移除作者</button>
          </div>;
        })}
        <button type="button" className={button} onClick={() => change("authors", [...value.authors, { id: id(), name: "", role: "", avatar: "", bio: "", linkedin: "", visible: true }])}>新增作者</button>
      </> : null}
      {mode === "settings" ? <div className="space-y-3 rounded-lg border bg-white p-4">
        <label>每页文章数<select className={field} value={value.pageSize} onChange={(e) => change("pageSize", Number(e.target.value) as NewsSettings["pageSize"])}>{NEWS_PAGE_SIZES.map((size) => <option key={size}>{size}</option>)}</select></label>
        <label><input type="checkbox" checked={value.hideEmptyCategories} onChange={(e) => change("hideEmptyCategories", e.target.checked)} /> 隐藏没有已发布文章的分类</label>
      </div> : null}
    </fieldset>
    <button type="button" className="rounded bg-[#80C900] px-4 py-2 font-semibold text-[#263000]" disabled={busy} onClick={save}>{busy ? "保存中…" : "保存新闻设置"}</button>
    {message ? <p role="status">{message}</p> : null}
  </div>;
}
