import { describe, expect, it } from "vitest";

import {
  SHEARING_STREAMLINE_RELEASE_APPROVAL,
  shouldRunShearingStreamlinePublication,
} from "@/lib/deployment/shearing-streamline-publication-gate";

describe("shearing streamline publication deployment gate", () => {
  it("opens only for the exact authorized production release", () => {
    expect(shouldRunShearingStreamlinePublication({})).toBe(false);
    expect(shouldRunShearingStreamlinePublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_STREAMLINE_RELEASE: SHEARING_STREAMLINE_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunShearingStreamlinePublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_STREAMLINE_RELEASE: "wrong",
    })).toBe(false);
    expect(shouldRunShearingStreamlinePublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_STREAMLINE_RELEASE: SHEARING_STREAMLINE_RELEASE_APPROVAL,
    })).toBe(true);
  });
});
