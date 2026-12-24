import { NextResponse } from "next/server";
import { z } from "zod";

import { requirePermission } from "@/lib/auth/guards";
import { assertSameOriginMutation } from "@/lib/auth/request-security";
import { pageErrorResponse } from "@/lib/http/page-response";
import { newsPageSlug, readNewsArticleDocument } from "@/lib/news/schema";
import { PageNotFoundError, PageService } from "@/lib/services/page-service";

export async function POST(request: Request) {
  try {
    assertSameOriginMutation(request);
    const principal = await requirePermission("page.write");
    const { id } = z.object({ id: z.string().min(1).max(160) }).strict().parse(await request.json());
    const service = new PageService();
    const page = await service.get(principal, id);
    const article = page.pageType === "NEWS" ? readNewsArticleDocument(page.draftContent) : null;
    if (!article) throw new PageNotFoundError("文章不存在。");
    const slug = `${article.slug.slice(0, 132)}-copy-${crypto.randomUUID().slice(0, 8)}`;
    const title = `${article.title.slice(0, 111)} (Copy)`;
    const { scheduledAt, homeOrder, slugHistory, ...content } = article;
    void scheduledAt; void homeOrder; void slugHistory;
    const copy = await service.create(principal, {
      name: title, slug: newsPageSlug(slug), pageType: "NEWS",
      document: { schemaVersion: 1, renderMode: "REPLACE_LEGACY", nodes: [{
        id: "news-article", type: "NEWS_ARTICLE", content: {
          ...content, slug, title, featured: false, seo: { ...article.seo, canonical: `/news/${slug}` },
        },
      }] },
    });
    return NextResponse.json({ id: copy.id }, { status: 201 });
  } catch (error) { return pageErrorResponse(error); }
}
