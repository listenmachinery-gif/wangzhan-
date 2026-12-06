import { NextRequest, NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/guards";
import { applicationsErrorResponse } from "@/lib/http/applications-response";
import { ApplicationsContentService } from "@/lib/services/applications-content-service";

export async function GET(request: NextRequest) {
  try {
    const principal = await requirePermission("page.read");
    return NextResponse.json(await new ApplicationsContentService().taxonomy(principal, Object.fromEntries(request.nextUrl.searchParams)));
  } catch (error) {
    return applicationsErrorResponse(error);
  }
}
