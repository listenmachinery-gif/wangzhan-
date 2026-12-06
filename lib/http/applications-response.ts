import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AuthenticationRequiredError, PermissionDeniedError } from "@/lib/auth/guards";
import { UntrustedOriginError } from "@/lib/auth/request-security";
import {
  ApplicationsConflictError,
  ApplicationsNotFoundError,
  ApplicationsPermissionError,
  ApplicationsValidationError,
} from "@/lib/services/applications-content-service";

export function applicationsErrorResponse(error: unknown) {
  if (error instanceof AuthenticationRequiredError) return NextResponse.json({ code: "UNAUTHENTICATED" }, { status: 401 });
  if (error instanceof PermissionDeniedError || error instanceof ApplicationsPermissionError) {
    return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
  }
  if (error instanceof UntrustedOriginError) return NextResponse.json({ code: "UNTRUSTED_ORIGIN" }, { status: 403 });
  if (error instanceof ApplicationsNotFoundError) return NextResponse.json({ code: "NOT_FOUND" }, { status: 404 });
  if (error instanceof ApplicationsConflictError) {
    return NextResponse.json({ code: "VERSION_CONFLICT", message: error.message }, { status: 409 });
  }
  if (error instanceof ApplicationsValidationError) {
    return NextResponse.json({ code: "INVALID_APPLICATIONS_CONTENT", message: error.message, details: error.details }, { status: 400 });
  }
  if (error instanceof ZodError || error instanceof SyntaxError) {
    return NextResponse.json({ code: "INVALID_APPLICATIONS_CONTENT", message: error.message }, { status: 400 });
  }
  console.error("Applications administration API error", error instanceof Error ? error.name : "UnknownError");
  return NextResponse.json({ code: "APPLICATIONS_OPERATION_FAILED" }, { status: 500 });
}
