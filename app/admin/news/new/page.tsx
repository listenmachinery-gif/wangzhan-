import { NewNewsArticleForm } from "@/components/admin/news/NewNewsArticleForm";
import { requirePermission } from "@/lib/auth/guards";

export default async function NewNewsArticlePage() { await requirePermission("page.write"); return <div className="space-y-6"><div><p className="text-sm font-semibold text-[#5F9500]">新闻管理</p><h1 className="mt-2 text-3xl font-semibold">新建新闻</h1><p className="mt-2 text-sm text-neutral-600">先创建草稿，再编辑封面、正文和 SEO 后发布。</p></div><NewNewsArticleForm /></div>; }
