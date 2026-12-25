"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { MediaAssetPicker } from "@/components/admin/pages/MediaAssetPicker";
import { RichNewsEditor, legacyToRich, type NewsProductOption } from "@/components/admin/news/RichNewsEditor";
import { newsArticleContentSchema, type NewsArticleContent, type NewsCategory } from "@/lib/news/schema";
import type { NewsSettings } from "@/lib/news/settings";

type EditablePage = { id: string; name: string; slug: string; status: string; version: number; draftContent: unknown; publishedAt: string | null };
type Props = {
  initialPage: EditablePage;
  mayPublish: boolean;
  products: NewsProductOption[];
  articles: { id: string; title: string }[];
  settings: NewsSettings;
};
const input = "mt-1.5 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm";
const button = "rounded-md border border-neutral-300 px-4 py-2 text-sm font-semibold disabled:opacity-40";

function articleContent(page: EditablePage) {
  const document = page.draftContent as { nodes?: { type: string; content: unknown }[] };
  return newsArticleContentSchema.parse(document.nodes?.find((item) => item.type === "NEWS_ARTICLE")?.content);
}

function articleDocument(content: NewsArticleContent) {
  return { schemaVersion: 1, renderMode: "REPLACE_LEGACY", nodes: [{ id: "news-article", type: "NEWS_ARTICLE", content }] };
}

async function mutate(url: string, method: string, payload: unknown) {
  const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "服务器未能保存修改。");
  return data as EditablePage;
}

const displayLabels = {
  cover: "详情封面", toc: "目录", tocH4: "目录包含 H4", takeaways: "关键要点",
  author: "作者简介", readingTime: "阅读时间", related: "相关文章", products: "相关设备", cta: "正文底部询盘按钮",
  sidebarInquiry: "右侧悬浮询盘入口",
} as const;

export function NewsArticleEditor({ initialPage, mayPublish, products, articles, settings }: Props) {
  const [page, setPage] = useState(initialPage);
  const [draft, setDraft] = useState(() => articleContent(initialPage));
  const [editorKey, setEditorKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<{ version: number; action: string; createdAt: string }[] | null>(null);
  const [localSchedule, setLocalSchedule] = useState("");
  const version = useRef(initialPage.version);
  const inFlight = useRef(false);
  const lastSaved = useRef(JSON.stringify(draft));
  const blocked = useRef(false);
  const route = `/api/admin/pages/${page.id}`;
  const hasPublishedVersion = Boolean(page.publishedAt) && page.status !== "ARCHIVED";
  const statusLabel = page.status === "ARCHIVED" ? "回收站" : hasPublishedVersion
    ? page.status === "DRAFT" ? "已发布 · 有待发布修改" : "已发布 / 定时发布"
    : "草稿";

  function updatePage(value: EditablePage) {
    version.current = value.version;
    setPage(value);
  }
  function patch<K extends keyof NewsArticleContent>(key: K, value: NewsArticleContent[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function patchDisplay(patch: NonNullable<NewsArticleContent["display"]>) {
    setDraft((current) => ({ ...current, display: { ...current.display, ...patch } }));
  }
  function patchSeo(patch: Partial<NewsArticleContent["seo"]>) {
    setDraft((current) => ({ ...current, seo: { ...current.seo, ...patch } }));
  }

  useEffect(() => {
    if (busy || uploading || blocked.current || JSON.stringify(draft) === lastSaved.current || page.status === "ARCHIVED") return;
    const parsed = newsArticleContentSchema.safeParse(draft);
    if (!parsed.success) return;
    const timer = setTimeout(async () => {
      if (inFlight.current) return;
      inFlight.current = true; setBusy(true);
      try {
        const result = await mutate(route, "PATCH", { version: version.current, name: parsed.data.title.slice(0, 120), document: articleDocument(parsed.data) });
        lastSaved.current = JSON.stringify(draft); updatePage(result); setMessage("已自动保存草稿。");
      } catch (error) {
        blocked.current = true;
        setMessage(error instanceof Error ? error.message : "自动保存失败，请手动重试。");
      } finally { inFlight.current = false; setBusy(false); }
    }, 10000);
    return () => clearTimeout(timer);
  }, [draft, busy, uploading, route, page.status]);

  async function save(publish = false) {
    if (inFlight.current || uploading) return;
    const parsed = newsArticleContentSchema.safeParse(draft);
    if (!parsed.success) {
      setMessage(parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).slice(0, 4).join("；"));
      return;
    }
    inFlight.current = true; setBusy(true);
    try {
      blocked.current = false;
      const saved = await mutate(route, "PATCH", { version: version.current, name: parsed.data.title.slice(0, 120), document: articleDocument(parsed.data) });
      lastSaved.current = JSON.stringify(draft);
      updatePage(saved);
      if (publish) {
        const released = await mutate(`${route}/publish`, "POST", { version: saved.version });
        updatePage(released);
      }
      setMessage(publish ? (draft.scheduledAt && Date.parse(draft.scheduledAt) > Date.now() ? "已安排定时发布。" : hasPublishedVersion ? "文章更新已发布。" : "文章已发布。") : "草稿已保存。");
    } catch (error) {
      blocked.current = true;
      setMessage(error instanceof Error ? error.message : "保存失败。");
    } finally { inFlight.current = false; setBusy(false); }
  }

  async function lifecycle(action: "unpublish" | "archive" | "restore") {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true);
    try {
      const result = await mutate(`/api/admin/news/${page.id}/status`, "POST", { version: version.current, action });
      updatePage(result); setMessage("文章状态已更新。");
    } catch (error) { setMessage(error instanceof Error ? error.message : "操作失败。"); }
    finally { inFlight.current = false; setBusy(false); }
  }
  async function showHistory() {
    try {
      const response = await fetch(`${route}/versions`);
      if (!response.ok) throw new Error("无法读取版本历史。");
      setHistory(await response.json());
    } catch (error) { setMessage(error instanceof Error ? error.message : "无法读取版本历史。"); }
  }
  async function restoreVersion(targetVersion: number) {
    if (inFlight.current || !window.confirm("将此版本恢复为草稿？当前未保存的修改会被替换。")) return;
    inFlight.current = true; setBusy(true);
    try {
      const result = await mutate(`${route}/rollback`, "POST", { version: version.current, targetVersion });
      const restored = articleContent(result);
      setDraft(restored); lastSaved.current = JSON.stringify(restored); updatePage(result);
      setEditorKey((key) => key + 1); setMessage("已恢复为草稿。");
    } catch (error) { setMessage(error instanceof Error ? error.message : "恢复失败。"); }
    finally { inFlight.current = false; setBusy(false); }
  }

  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Link href="/admin/news" className="text-sm font-semibold text-[#426600]">← 新闻管理</Link>
        <h1 className="mt-2 max-w-3xl break-words text-3xl font-semibold">{draft.title}</h1>
        <p className="mt-2 text-sm text-neutral-500">{statusLabel} · /news/{draft.slug}</p>
        {hasPublishedVersion ? <p className="mt-2 text-sm text-neutral-600">可以直接编辑。保存草稿后，前台继续显示上一次发布的内容。</p> : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={`/admin/news/${page.id}/preview`} target="_blank" className={button}>预览已保存草稿</Link>
        {page.status !== "ARCHIVED" ? <>
          <button type="button" className={button} disabled={busy || uploading} onClick={() => void save()}>保存草稿</button>
          {mayPublish ? <button type="button" className={`${button} bg-[#80C900] text-[#263000]`} disabled={busy || uploading} onClick={() => void save(true)}>{hasPublishedVersion ? "更新发布" : "保存并发布"}</button> : null}
        </> : null}
      </div>
    </header>
    {message ? <p role="status" className="rounded border bg-neutral-50 p-3 text-sm">{message}</p> : null}
    {uploading ? <p role="status" className="text-sm">正在上传正文图片…</p> : null}
    <fieldset disabled={page.status === "ARCHIVED"} className="space-y-6">
      <section className="grid gap-4 rounded-lg border bg-white p-5 md:grid-cols-2">
        <h2 className="text-xl font-bold md:col-span-2">基本信息</h2>
        <label className="md:col-span-2">标题<input className={input} maxLength={240} value={draft.title} onChange={(e) => patch("title", e.target.value)} /></label>
        <label className="md:col-span-2">文章 Slug<input className={input} value={draft.slug} onChange={(e) => setDraft((current) => ({
          ...current, slug: e.target.value, seo: { ...current.seo, canonical: `/news/${e.target.value}` },
        }))} /></label>
        <label className="md:col-span-2">摘要<textarea className={input} rows={3} value={draft.excerpt} onChange={(e) => patch("excerpt", e.target.value)} /></label>
        <label>导航归类<select className={input} value={draft.category} onChange={(e) => patch("category", e.target.value as NewsCategory)}><option value="MACHINE_EXPERTISE">Machine Expertise</option><option value="PRODUCT_SHIPMENT">Product Shipment</option></select></label>
        <label>主分类<select className={input} value={draft.primaryCategoryId ?? ""} onChange={(e) => patch("primaryCategoryId", e.target.value || undefined)}><option value="">使用导航归类</option>{settings.categories.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>附加分类<select multiple className={input} value={draft.categoryIds ?? []} onChange={(e) => patch("categoryIds", Array.from(e.target.selectedOptions, (option) => option.value))}>{settings.categories.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>标签<select multiple className={input} value={draft.tagIds ?? []} onChange={(e) => patch("tagIds", Array.from(e.target.selectedOptions, (option) => option.value))}>{settings.tags.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>作者资料<select className={input} value={draft.authorId ?? ""} onChange={(e) => patch("authorId", e.target.value || undefined)}><option value="">使用文章作者字段</option>{settings.authors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label>发布日期<input type="date" className={input} value={draft.publishDate} onChange={(e) => patch("publishDate", e.target.value)} /></label>
        {!draft.authorId ? <>
          <label>作者名称<input className={input} value={draft.authorName} onChange={(e) => patch("authorName", e.target.value)} /></label>
          <label>作者职位<input className={input} value={draft.authorRole} onChange={(e) => patch("authorRole", e.target.value)} /></label>
          <MediaAssetPicker kind="image" label="选择作者头像" onSelect={(asset) => patch("authorAvatar", asset.url)} />
        </> : null}
        <label>定时上线（浏览器当地时间）<input type="datetime-local" className={input} value={localSchedule || (draft.scheduledAt ? new Date(Date.parse(draft.scheduledAt) - new Date(draft.scheduledAt).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "")} onChange={(e) => {
          setLocalSchedule(e.target.value);
          const time = Date.parse(e.target.value);
          patch("scheduledAt", Number.isFinite(time) ? new Date(time).toISOString() : undefined);
        }} /></label>
      </section>

      <section className="grid gap-4 rounded-lg border bg-white p-5 md:grid-cols-2">
        <h2 className="text-xl font-bold md:col-span-2">封面和显示</h2>
        <label>封面地址<input className={input} value={draft.coverImage} onChange={(e) => patch("coverImage", e.target.value)} /></label>
        <label>封面 ALT<input className={input} value={draft.coverAlt} onChange={(e) => patch("coverAlt", e.target.value)} /></label>
        <MediaAssetPicker kind="image" label="选择封面" onSelect={(asset) => setDraft((current) => ({ ...current, coverImage: asset.url, coverAlt: asset.altText || current.coverAlt }))} />
        <label>封面比例<select className={input} value={draft.display?.coverRatio ?? "16:9"} onChange={(e) => patchDisplay({ coverRatio: e.target.value as "16:9" | "3:2" | "original" })}><option>16:9</option><option>3:2</option><option value="original">原始比例</option></select></label>
        <label>封面水平焦点<input className="block w-full" type="range" min="0" max="100" value={draft.display?.coverFocusX ?? 50} onChange={(e) => patchDisplay({ coverFocusX: Number(e.target.value) })} /></label>
        <label>封面垂直焦点<input className="block w-full" type="range" min="0" max="100" value={draft.display?.coverFocusY ?? 50} onChange={(e) => patchDisplay({ coverFocusY: Number(e.target.value) })} /></label>
        <div className="flex flex-wrap gap-4 md:col-span-2">{Object.entries(displayLabels).map(([key, label]) => {
          const name = key as keyof typeof displayLabels;
          return <label key={key} className="text-sm"><input type="checkbox" checked={draft.display?.[name] ?? name !== "tocH4"} onChange={(e) => patchDisplay({ [name]: e.target.checked })} /> {label}</label>;
        })}</div>
        <label className="self-center"><input type="checkbox" checked={draft.featured} onChange={(e) => patch("featured", e.target.checked)} /> 推荐文章</label>
        <label>推荐顺序（越小越靠前）<input type="number" className={input} min="0" value={draft.featuredOrder ?? ""} onChange={(e) => patch("featuredOrder", e.target.value ? Number(e.target.value) : undefined)} /></label>
        <label>首页展示顺序（留空按时间）<input type="number" className={input} min="0" value={draft.homeOrder ?? ""} onChange={(e) => patch("homeOrder", e.target.value ? Number(e.target.value) : undefined)} /></label>
      </section>

      <section className="space-y-4 rounded-lg border bg-white p-5">
        <h2 className="text-xl font-bold">文章正文</h2>
        <RichNewsEditor key={editorKey} initial={draft.body?.document ?? legacyToRich(draft.blocks)} products={products}
          onChange={(document) => patch("body", { version: 1, document })} onUploading={setUploading} />
        <label className="block">要点标题<input className={input} value={draft.display?.takeawaysTitle ?? ""} placeholder="Key Takeaways" onChange={(e) => patchDisplay({ takeawaysTitle: e.target.value })} /></label>
        <div className="space-y-2"><p className="font-semibold">关键要点</p>{draft.keyTakeaways.map((item, i) => <div key={i} className="flex flex-wrap items-center gap-2">
          <input aria-label={`要点 ${i + 1}`} className={`${input} min-w-40 flex-1`} value={item} onChange={(e) => patch("keyTakeaways", draft.keyTakeaways.map((text, index) => index === i ? e.target.value : text))} />
          <button type="button" disabled={!i} className={button} onClick={() => { const items = [...draft.keyTakeaways]; [items[i - 1], items[i]] = [items[i], items[i - 1]]; patch("keyTakeaways", items); }}>上移</button>
          <button type="button" className={button} onClick={() => patch("keyTakeaways", draft.keyTakeaways.filter((_, index) => index !== i))}>移除</button>
        </div>)}<button type="button" className={button} onClick={() => patch("keyTakeaways", [...draft.keyTakeaways, ""])}>增加要点</button></div>
      </section>

      <section className="grid gap-4 rounded-lg border bg-white p-5 md:grid-cols-2">
        <h2 className="text-xl font-bold md:col-span-2">相关推荐</h2>
        <label>关联设备<select multiple className={input} value={draft.relatedProductIds ?? []} onChange={(e) => patch("relatedProductIds", Array.from(e.target.selectedOptions, (option) => option.value))}>{products.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>
        <label>相关文章<select multiple className={input} value={draft.relatedArticleIds ?? []} onChange={(e) => patch("relatedArticleIds", Array.from(e.target.selectedOptions, (option) => option.value))}>{articles.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</select></label>
      </section>

      <section className="grid gap-4 rounded-lg border bg-white p-5 md:grid-cols-2">
        <h2 className="text-xl font-bold md:col-span-2">SEO</h2>
        <label className="md:col-span-2">SEO 标题<input className={input} value={draft.seo.title} onChange={(e) => patchSeo({ title: e.target.value })} /></label>
        <label className="md:col-span-2">Meta Description<textarea className={input} rows={3} value={draft.seo.description} onChange={(e) => patchSeo({ description: e.target.value })} /></label>
        <label>Canonical<input className={input} value={draft.seo.canonical} readOnly /></label>
        <label className="self-center"><input type="checkbox" checked={draft.seo.robotsIndex} onChange={(e) => patchSeo({ robotsIndex: e.target.checked })} /> 允许搜索引擎索引</label>
        <label>Open Graph 图片<input className={input} value={draft.seo.openGraphImage} onChange={(e) => patchSeo({ openGraphImage: e.target.value })} /></label>
        <MediaAssetPicker kind="image" label="选择 Open Graph 图片" onSelect={(asset) => patchSeo({ openGraphImage: asset.url, openGraphImageAlt: asset.altText })} />
        <label>Open Graph 标题<input className={input} value={draft.seo.openGraphTitle ?? ""} onChange={(e) => patchSeo({ openGraphTitle: e.target.value })} /></label>
        <label>Open Graph 描述<textarea className={input} rows={2} value={draft.seo.openGraphDescription ?? ""} onChange={(e) => patchSeo({ openGraphDescription: e.target.value })} /></label>
      </section>
    </fieldset>
    <section className="space-y-3 rounded-lg border bg-white p-5">
      <h2 className="text-xl font-bold">版本与状态</h2>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => void showHistory()}>版本历史</button>
        {mayPublish && page.status !== "ARCHIVED" ? <>
          <button type="button" className={button} disabled={busy} onClick={() => void lifecycle("unpublish")}>取消发布</button>
          <button type="button" className={`${button} text-red-700`} disabled={busy} onClick={() => { if (window.confirm("将文章移入回收站并停止公开访问？")) void lifecycle("archive"); }}>移入回收站</button>
        </> : null}
        {mayPublish && page.status === "ARCHIVED" ? <button type="button" className={button} disabled={busy} onClick={() => void lifecycle("restore")}>恢复为草稿</button> : null}
      </div>
      {history?.map((entry) => <div className="flex items-center justify-between border-t py-2" key={entry.version}>
        <span className="text-sm">V{entry.version} · {entry.action} · {new Date(entry.createdAt).toLocaleString()}</span>
        {page.status !== "ARCHIVED" ? <button type="button" className={button} disabled={busy} onClick={() => void restoreVersion(entry.version)}>恢复为草稿</button> : null}
      </div>)}
    </section>
  </div>;
}
