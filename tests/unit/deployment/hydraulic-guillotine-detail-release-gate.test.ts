import { describe, expect, it } from "vitest";

import { shouldRunHydraulicGuillotineDetailRelease } from "@/lib/deployment/hydraulic-guillotine-detail-release-gate";

describe("hydraulic guillotine detail release gate", () => {
  it("runs only for the main-site production deployment", () => {
    const mainProject = "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg";
    expect(shouldRunHydraulicGuillotineDetailRelease({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main", VERCEL_PROJECT_ID: mainProject })).toBe(true);
    expect(shouldRunHydraulicGuillotineDetailRelease({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "main", VERCEL_PROJECT_ID: mainProject })).toBe(false);
    expect(shouldRunHydraulicGuillotineDetailRelease({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "feature", VERCEL_PROJECT_ID: mainProject })).toBe(false);
    expect(shouldRunHydraulicGuillotineDetailRelease({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main", VERCEL_PROJECT_ID: "prj_database_admin" })).toBe(false);
    expect(shouldRunHydraulicGuillotineDetailRelease({})).toBe(false);
  });
});
