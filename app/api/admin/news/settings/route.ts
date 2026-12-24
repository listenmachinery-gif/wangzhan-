import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requirePermission } from "@/lib/auth/guards";
import { assertSameOriginMutation } from "@/lib/auth/request-security";
import { db } from "@/lib/db/client";
import { pageErrorResponse } from "@/lib/http/page-response";
import { PageConflictError, PageValidationError } from "@/lib/services/page-service";
import { NEWS_SETTINGS_KEY, newsSettingsSchema } from "@/lib/news/settings";

const requestSchema = z.object({ version: z.number().int().nonnegative(), value: newsSettingsSchema }).strict();

function refs(document: unknown) {
  const nodes = (document as { nodes?: { type: string; content: Record<string, unknown> }[] } | null)?.nodes;
  return Array.isArray(nodes) ? nodes.find((item) => item?.type === "NEWS_ARTICLE")?.content : undefined;
}

export async function PUT(request: Request) {
  try {
    assertSameOriginMutation(request);
    const principal = await requirePermission("page.publish");
    const { version, value } = requestSchema.parse(await request.json());
    const record = await db.$transaction(async (transaction) => {
      const existing = await transaction.siteSetting.findUnique({ where: { key: NEWS_SETTINGS_KEY } });
      if ((existing?.version ?? 0) !== version) throw new PageConflictError("新闻设置已被其他编辑更新，请刷新。");
      const categories = new Set(value.categories.map((item) => item.id));
      const tags = new Set(value.tags.map((item) => item.id));
      const authors = new Set(value.authors.map((item) => item.id));
      const articles = await transaction.sitePage.findMany({ where: { pageType: "NEWS", slug: { startsWith: "news-" } }, select: { name: true, draftContent: true, publishedContent: true } });
      for (const article of articles) {
        for (const snapshot of [article.draftContent, article.publishedContent]) {
          const content = refs(snapshot);
          if (!content) continue;
          const removed = (typeof content.primaryCategoryId === "string" && !categories.has(content.primaryCategoryId))
            || (Array.isArray(content.categoryIds) && content.categoryIds.some((id) => typeof id === "string" && !categories.has(id)))
            || (Array.isArray(content.tagIds) && content.tagIds.some((id) => typeof id === "string" && !tags.has(id)))
            || (typeof content.authorId === "string" && !authors.has(content.authorId));
          if (removed) throw new PageValidationError(`「${article.name}」仍引用此设置，请先重新分配文章。`);
        }
      }
      const stored = await transaction.siteSetting.upsert({
        where: { key: NEWS_SETTINGS_KEY },
        create: { key: NEWS_SETTINGS_KEY, value },
        update: { value, version: { increment: 1 } },
      });
      const avatars = value.authors.flatMap((author) => {
        const match = author.avatar.match(/^\/api\/media\/([A-Za-z0-9_-]+)$/);
        return match ? [{ mediaAssetId: match[1], entityType: "SiteSetting", entityId: stored.id, field: `news:author:${author.id}` }] : [];
      });
      const avatarIds = [...new Set(avatars.map((item) => item.mediaAssetId))];
      const available = avatarIds.length ? await transaction.mediaAsset.count({ where: { id: { in: avatarIds }, lifecycleStatus: "ACTIVE" } }) : 0;
      if (available !== avatarIds.length) throw new PageValidationError("有作者头像已不可用，请从媒体库重新选择。");
      await transaction.mediaReference.deleteMany({ where: { entityType: "SiteSetting", entityId: stored.id } });
      if (avatars.length) await transaction.mediaReference.createMany({ data: avatars });
      await transaction.auditLog.create({ data: { actorId: principal.id, action: "news.settings.update", entityType: "SiteSetting", entityId: stored.id, after: { version: stored.version } } });
      return stored;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    revalidatePath("/");
    revalidatePath("/news", "layout");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ version: record.version, value: record.value });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2034"].includes(error.code)) {
      return pageErrorResponse(new PageConflictError("新闻设置已被其他编辑更新，请刷新。"));
    }
    return pageErrorResponse(error);
  }
}
