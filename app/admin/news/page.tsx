import Link from "next/link";
import type { Prisma } from "@prisma/client";

import { ArticleList } from "@/components/admin/news/ArticleList";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { readMinutes, richText } from "@/lib/news/rich-content";
import { NEWS_CATEGORY_LABELS, readNewsArticleDocument } from "@/lib/news/schema";
import { getNewsSettings } from "@/lib/news/settings-repository";

export const dynamic = "force-dynamic";
const field = "rounded border border-neutral-300 px-3 py-2";

export default async function AdminNewsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; status?: string; order?: string }> }) {
  const principal = await requirePermission("page.read");
  const filters = await searchParams;
  const query = typeof filters.q === "string" ? filters.q.trim().slice(0, 120) : "";
  const status = filters.status === "PUBLISHED" || filters.status === "DRAFT" || filters.status === "ARCHIVED" ? filters.status : undefined;
  const publicationFilter: Prisma.SitePageWhereInput = status === "PUBLISHED"
    ? { status: { not: "ARCHIVED" }, publishedAt: { not: null } }
    : status === "DRAFT" ? { status, publishedAt: null } : { status };
  const [pages, { value: settings }] = await Promise.all([
    db.sitePage.findMany({
      where: { pageType: "NEWS", slug: { startsWith: "news-" }, ...publicationFilter, name: query ? { contains: query, mode: "insensitive" } : undefined },
      select: { id: true, name: true, version: true, status: true, publishedAt: true, updatedAt: true, draftContent: true },
      orderBy: filters.order === "title" ? [{ name: "asc" }, { id: "asc" }] : [{ updatedAt: "desc" }, { id: "asc" }],
    }), getNewsSettings(),
  ]);
  const rows = pages.flatMap((page) => {
    const article = readNewsArticleDocument(page.draftContent);
    if (filters.category && article?.category !== filters.category && article?.primaryCategoryId !== filters.category && !article?.categoryIds?.includes(filters.category)) return [];
    const category = settings.categories.find((item) => item.id === article?.primaryCategoryId);
    const scheduled = page.publishedAt && article?.scheduledAt && Date.parse(article.scheduledAt) > Date.now();
    const bodyText = article?.body ? richText(article.body.document) : article?.blocks.flatMap((block) => "text" in block ? [block.text] : "items" in block ? block.items : []).join(" ") ?? "";
    return [{
      id: page.id, version: page.version, title: article?.title ?? page.name, cover: article?.coverImage ?? "",
      category: category?.label ?? (article ? NEWS_CATEGORY_LABELS[article.category] : "内容需修复"),
      author: settings.authors.find((item) => item.id === article?.authorId)?.name ?? article?.authorName ?? "",
      state: scheduled ? "定时发布" : page.status === "ARCHIVED" ? "回收站" : page.status === "PUBLISHED" ? "已发布" : page.publishedAt ? "已发布 · 有待发布修改" : "草稿",
      date: article?.publishDate ?? "", updated: page.updatedAt.toISOString().slice(0, 10),
      readMinutes: readMinutes(bodyText), featured: article?.featured ?? false,
    }];
  });
  const mayEdit = can(principal, "page.write");
  const mayPublish = can(principal, "page.publish");

  return <div className="space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-3xl font-bold">新闻管理</h1>
      <div className="flex flex-wrap gap-2">
        {can(principal, "media.read") ? <Link href="/admin/media" className={field}>媒体库</Link> : null}
        {mayPublish ? <Link href="/admin/news/settings" className={field}>分类、标签、作者与设置</Link> : null}
        {mayEdit ? <Link href="/admin/news/new" className={`${field} bg-[#80C900] font-bold text-[#263000]`}>新建新闻</Link> : null}
      </div>
    </header>
    <form className="flex flex-wrap gap-2" action="/admin/news">
      <input aria-label="搜索新闻标题" className={field} name="q" defaultValue={query} placeholder="搜索新闻标题" />
      <select aria-label="分类" className={field} name="category" defaultValue={filters.category ?? ""}><option value="">全部分类</option>
        {Object.entries(NEWS_CATEGORY_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        {settings.categories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>
      <select aria-label="状态" className={field} name="status" defaultValue={status ?? ""}><option value="">全部状态</option><option value="DRAFT">草稿</option><option value="PUBLISHED">已发布 / 定时</option><option value="ARCHIVED">回收站</option></select>
      <select aria-label="排序" className={field} name="order" defaultValue={filters.order ?? ""}><option value="">更新时间</option><option value="title">标题</option></select>
      <button className={field} type="submit">筛选</button>
    </form>
    <ArticleList rows={rows} mayEdit={mayEdit} mayPublish={mayPublish} />
  </div>;
}
