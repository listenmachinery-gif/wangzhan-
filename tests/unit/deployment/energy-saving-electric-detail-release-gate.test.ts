import { describe, expect, it } from "vitest";

import { shouldRunEnergySavingElectricDetailRelease } from "@/lib/deployment/energy-saving-electric-detail-release-gate";

describe("energy-saving electric detail release gate", () => {
  it("runs only for the main-site production deployment", () => {
    const mainProject = "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg";

    expect(shouldRunEnergySavingElectricDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(true);
    expect(shouldRunEnergySavingElectricDetailRelease({
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(false);
    expect(shouldRunEnergySavingElectricDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "feature",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(false);
    expect(shouldRunEnergySavingElectricDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: "prj_database_admin",
    })).toBe(false);
    expect(shouldRunEnergySavingElectricDetailRelease({})).toBe(false);
  });
});
