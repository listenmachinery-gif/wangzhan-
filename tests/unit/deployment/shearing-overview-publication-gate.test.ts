import { describe, expect, it } from "vitest";

import {
  SHEARING_OVERVIEW_RELEASE_APPROVAL,
  shouldRunShearingOverviewPublication,
} from "@/lib/deployment/shearing-overview-publication-gate";

describe("shearing overview publication gate", () => {
  it("opens only for the explicitly approved production release", () => {
    expect(shouldRunShearingOverviewPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_OVERVIEW_RELEASE: SHEARING_OVERVIEW_RELEASE_APPROVAL,
    })).toBe(true);
    expect(shouldRunShearingOverviewPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_OVERVIEW_RELEASE: SHEARING_OVERVIEW_RELEASE_APPROVAL,
    })).toBe(false);
  });
});
