import { describe, expect, it } from "vitest";

import { shouldRunBendingProductDetailRelease } from "@/lib/deployment/bending-product-detail-release-gate";

describe("shouldRunBendingProductDetailRelease", () => {
  const productionMain = {
    VERCEL_ENV: "production",
    VERCEL_GIT_COMMIT_REF: "main",
    VERCEL_PROJECT_ID: "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg",
  };

  it("runs only for the main production website", () => {
    expect(shouldRunBendingProductDetailRelease(productionMain)).toBe(true);
    expect(shouldRunBendingProductDetailRelease({ ...productionMain, VERCEL_ENV: "preview" })).toBe(false);
    expect(shouldRunBendingProductDetailRelease({ ...productionMain, VERCEL_GIT_COMMIT_REF: "feature" })).toBe(false);
    expect(shouldRunBendingProductDetailRelease({ ...productionMain, VERCEL_PROJECT_ID: "other-project" })).toBe(false);
  });
});
