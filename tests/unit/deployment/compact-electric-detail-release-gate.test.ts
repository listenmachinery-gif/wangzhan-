import { describe, expect, it } from "vitest";

import { shouldRunCompactElectricDetailRelease } from "@/lib/deployment/compact-electric-detail-release-gate";

describe("compact electric detail release gate", () => {
  it("runs only for the main-site production deployment", () => {
    const mainProject = "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg";

    expect(shouldRunCompactElectricDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(true);
    expect(shouldRunCompactElectricDetailRelease({
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(false);
    expect(shouldRunCompactElectricDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "feature",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(false);
    expect(shouldRunCompactElectricDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: "prj_database_admin",
    })).toBe(false);
    expect(shouldRunCompactElectricDetailRelease({})).toBe(false);
  });
});
