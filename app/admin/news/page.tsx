import Link from "next/link";

import { requirePermission } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { NEWS_CATEGORY_LABELS, newsArticleContentSchema } from "@/lib/news/schema";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage() {
  await requirePermission("page.read");
  const pages = await db.sitePage.findMany({ where: { pageType: "NEWS", slug: { startsWith: "news-" } }, orderBy: { updatedAt: "desc" } });
  const articles = pages.map((page) => { const document = page.draftContent as { nodes?: Array<{ type?: string; content?: unknown }> }; const parsed = newsArticleContentSchema.safeParse(document.nodes?.find((node) => node.type === "NEWS_ARTICLE")?.content); return { page, article: parsed.success ? parsed.data : null }; });
  return <div className="space-y-6"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-[#5F9500]">内容运营</p><h1 className="mt-2 text-3xl font-semibold">新闻管理</h1><p className="mt-2 text-sm text-neutral-600">管理 Product Shipment 与 Machine Expertise 的草稿、SEO 和发布版本。</p></div><Link href="/admin/news/new" className="rounded-lg bg-[#80C900] px-4 py-2.5 text-sm font-bold text-[#253000]">新建新闻</Link></header><div className="overflow-hidden rounded-xl border bg-white"><table className="w-full text-left text-sm"><thead className="bg-neutral-50 text-neutral-500"><tr><th className="px-5 py-3">文章</th><th className="px-5 py-3">分类</th><th className="px-5 py-3">状态</th><th className="px-5 py-3">更新时间</th><th className="px-5 py-3"><span className="sr-only">操作</span></th></tr></thead><tbody>{articles.map(({ page, article }) => <tr key={page.id} className="border-t"><td className="px-5 py-4 font-semibold">{article?.title ?? page.name}</td><td className="px-5 py-4">{article ? NEWS_CATEGORY_LABELS[article.category] : "内容需修复"}</td><td className="px-5 py-4">{page.status}</td><td className="px-5 py-4 text-neutral-500">{page.updatedAt.toISOString().slice(0, 10)}</td><td className="px-5 py-4 text-right"><Link href={`/admin/news/${page.id}`} className="font-semibold text-[#5F9500]">编辑</Link></td></tr>)}</tbody></table>{articles.length === 0 ? <div className="p-10 text-center text-neutral-500">还没有新闻文章。点击“新建新闻”开始创建。</div> : null}</div></div>;
}
