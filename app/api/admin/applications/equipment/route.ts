import { NextRequest, NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/guards";
import { assertSameOriginMutation } from "@/lib/auth/request-security";
import { applicationsErrorResponse } from "@/lib/http/applications-response";
import { ApplicationsContentService } from "@/lib/services/applications-content-service";

export async function GET(request: NextRequest) {
  try {
    const principal = await requirePermission("page.read");
    return NextResponse.json(await new ApplicationsContentService().equipment(principal, Object.fromEntries(request.nextUrl.searchParams)));
  } catch (error) {
    return applicationsErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    assertSameOriginMutation(request);
    const principal = await requirePermission("page.write");
    const { id, ...input } = await request.json() as { id: string } & Record<string, unknown>;
    return NextResponse.json(await new ApplicationsContentService().updateEquipment(principal, id, input));
  } catch (error) {
    return applicationsErrorResponse(error);
  }
}
