import { NextRequest, NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/guards";
import { assertSameOriginMutation } from "@/lib/auth/request-security";
import { applicationsErrorResponse } from "@/lib/http/applications-response";
import { ApplicationsContentService } from "@/lib/services/applications-content-service";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginMutation(request);
    const principal = await requirePermission("page.publish");
    const { id } = await context.params;
    return NextResponse.json(await new ApplicationsContentService().unpublish(principal, id, await request.json()));
  } catch (error) {
    return applicationsErrorResponse(error);
  }
}
