import { NextRequest, NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/guards";
import { assertSameOriginMutation } from "@/lib/auth/request-security";
import { applicationsErrorResponse } from "@/lib/http/applications-response";
import { ApplicationsContentService } from "@/lib/services/applications-content-service";

type Context = { params: Promise<{ id: string }> };

export async function GET(_: NextRequest, context: Context) {
  try {
    const principal = await requirePermission("page.read");
    const { id } = await context.params;
    return NextResponse.json(await new ApplicationsContentService().get(principal, id));
  } catch (error) {
    return applicationsErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  try {
    assertSameOriginMutation(request);
    const principal = await requirePermission("page.write");
    const { id } = await context.params;
    return NextResponse.json(await new ApplicationsContentService().saveDraft(principal, id, await request.json()));
  } catch (error) {
    return applicationsErrorResponse(error);
  }
}
