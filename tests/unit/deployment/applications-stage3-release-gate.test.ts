import { describe, expect, it } from "vitest";

import { shouldRunApplicationsStage3Release } from "@/lib/deployment/applications-stage3-release-gate";

describe("Applications Stage 3 production release gate", () => {
  it("runs only in the Production deployment", () => {
    expect(shouldRunApplicationsStage3Release({ VERCEL_ENV: "production" })).toBe(true);
    expect(shouldRunApplicationsStage3Release({ VERCEL_ENV: "preview" })).toBe(false);
    expect(shouldRunApplicationsStage3Release({ VERCEL_ENV: "development" })).toBe(false);
    expect(shouldRunApplicationsStage3Release({})).toBe(false);
  });
});
