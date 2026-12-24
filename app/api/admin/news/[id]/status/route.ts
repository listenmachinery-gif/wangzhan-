import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requirePermission } from "@/lib/auth/guards";
import { assertSameOriginMutation } from "@/lib/auth/request-security";
import { db } from "@/lib/db/client";
import { pageErrorResponse } from "@/lib/http/page-response";
import { PageConflictError, PageNotFoundError, PageValidationError, publicPathsForPageSlug } from "@/lib/services/page-service";

const statusRequest = z.object({ version: z.number().int().positive(), action: z.enum(["archive", "restore", "unpublish"]) }).strict();

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginMutation(request);
    const principal = await requirePermission("page.publish");
    const { version, action } = statusRequest.parse(await request.json());
    const { id } = await params;
    const updated = await db.$transaction(async (transaction) => {
      const current = await transaction.sitePage.findUnique({ where: { id } });
      if (current?.pageType !== "NEWS" || !current.slug.startsWith("news-")) throw new PageNotFoundError("News article was not found.");
      if ((action === "restore") !== (current.status === "ARCHIVED")) throw new PageValidationError("该文章的状态已改变，请刷新后再试。");
      const status = action === "archive" ? "ARCHIVED" : "DRAFT";
      const changed = await transaction.sitePage.updateMany({
        where: { id, version },
        data: { status, publishedAt: null, version: { increment: 1 } },
      });
      if (changed.count !== 1) throw new PageConflictError("文章已被修改，请重新加载。");
      await transaction.pageVersion.create({
        data: { pageId: id, version: version + 1, snapshot: current.draftContent as Prisma.InputJsonValue, action: action.toUpperCase(), createdById: principal.id },
      });
      await transaction.auditLog.create({
        data: { actorId: principal.id, action: `news.${action}`, entityType: "SitePage", entityId: id, before: { status: current.status }, after: { status } },
      });
      return transaction.sitePage.findUniqueOrThrow({ where: { id } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    publicPathsForPageSlug(updated.slug).forEach((path) => revalidatePath(path));
    return NextResponse.json(updated);
  } catch (error) {
    return pageErrorResponse(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034"
      ? new PageConflictError("文章已被修改，请重新加载。") : error);
  }
}
