import { describe, expect, it } from "vitest";

import { shouldRunHydraulicGuillotineDetailRelease } from "@/lib/deployment/hydraulic-guillotine-detail-release-gate";

describe("hydraulic guillotine detail release gate", () => {
  it("runs only for the main production deployment", () => {
    expect(shouldRunHydraulicGuillotineDetailRelease({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main" })).toBe(true);
    expect(shouldRunHydraulicGuillotineDetailRelease({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "main" })).toBe(false);
    expect(shouldRunHydraulicGuillotineDetailRelease({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "feature" })).toBe(false);
    expect(shouldRunHydraulicGuillotineDetailRelease({})).toBe(false);
  });
});
