import { describe, expect, it } from "vitest";

import {
  SHEARING_RANGE_MODELS_RELEASE_APPROVAL,
  shouldRunShearingRangeModelsPublication,
} from "@/lib/deployment/shearing-range-models-publication-gate";

describe("shearing range models publication deployment gate", () => {
  it("opens only for the exact authorized production release", () => {
    expect(shouldRunShearingRangeModelsPublication({})).toBe(false);
    expect(shouldRunShearingRangeModelsPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_RANGE_MODELS_RELEASE: SHEARING_RANGE_MODELS_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunShearingRangeModelsPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_RANGE_MODELS_RELEASE: "wrong",
    })).toBe(false);
    expect(shouldRunShearingRangeModelsPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_RANGE_MODELS_RELEASE: SHEARING_RANGE_MODELS_RELEASE_APPROVAL,
    })).toBe(true);
  });
});
