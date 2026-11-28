import { NextRequest, NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/guards";
import { assertSameOriginMutation } from "@/lib/auth/request-security";
import { administrationErrorResponse } from "@/lib/http/administration-response";
import { MachineFinderAdminConflictError, MachineFinderAdminService, MachineFinderAdminValidationError } from "@/lib/services/machine-finder-admin-service";

export async function PUT(request: NextRequest) {
  try {
    assertSameOriginMutation(request);
    const principal = await requirePermission("specification.write");
    return NextResponse.json(await new MachineFinderAdminService().save(principal, await request.json()));
  } catch (error) {
    if (error instanceof MachineFinderAdminConflictError) return NextResponse.json({ code: "VERSION_CONFLICT", message: error.message }, { status: 409 });
    if (error instanceof MachineFinderAdminValidationError || error instanceof SyntaxError) return NextResponse.json({ code: "INVALID_INPUT", message: error.message }, { status: 400 });
    return administrationErrorResponse(error);
  }
}
