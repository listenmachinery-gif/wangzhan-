import { describe, expect, it } from "vitest";

import { shouldRunHydraulicSwingBeamDetailRelease } from "@/lib/deployment/hydraulic-swing-beam-detail-release-gate";

describe("hydraulic swing beam detail release gate", () => {
  it("runs only for the main-site production deployment", () => {
    const mainProject = "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg";

    expect(shouldRunHydraulicSwingBeamDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(true);
    expect(shouldRunHydraulicSwingBeamDetailRelease({
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(false);
    expect(shouldRunHydraulicSwingBeamDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "feature",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(false);
    expect(shouldRunHydraulicSwingBeamDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: "prj_database_admin",
    })).toBe(false);
    expect(shouldRunHydraulicSwingBeamDetailRelease({})).toBe(false);
  });
});
