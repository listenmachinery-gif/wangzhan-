import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requirePermission } from "@/lib/auth/guards";
import { assertSameOriginMutation } from "@/lib/auth/request-security";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { getAdminCategoryPageContext } from "@/lib/category-page/server-context";
import { pageErrorResponse } from "@/lib/http/page-response";
import { PageNotFoundError, PageService } from "@/lib/services/page-service";

const inputSchema = z.object({ categoryId: z.string().trim().min(1).max(160) }).strict();

export async function POST(request: NextRequest) {
  try {
    assertSameOriginMutation(request);
    const principal = await requirePermission("page.write");
    const input = inputSchema.parse(await request.json());
    const context = await getAdminCategoryPageContext({ id: input.categoryId });
    if (!context) throw new PageNotFoundError("Product category was not found.");
    const service = new PageService();
    const slug = `series-${context.category.slug}`;
    const existing = await service.getBySlug(principal, slug);
    if (existing) return NextResponse.json(existing);
    const page = await service.create(principal, {
      name: `${context.category.name} Category Page`,
      slug,
      pageType: "CATEGORY",
      document: createDefaultCategoryPageDocument(context.category, context.products),
    });
    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    return pageErrorResponse(error);
  }
}
