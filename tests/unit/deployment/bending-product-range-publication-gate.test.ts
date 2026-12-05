import { describe, expect, it } from "vitest";

import {
  BENDING_PRODUCT_RANGE_RELEASE_APPROVAL,
  shouldRunBendingProductRangePublication,
} from "@/lib/deployment/bending-product-range-publication-gate";

describe("bending product range publication gate", () => {
  it("opens only for the explicitly approved production release", () => {
    expect(shouldRunBendingProductRangePublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_PRODUCT_RANGE_RELEASE: BENDING_PRODUCT_RANGE_RELEASE_APPROVAL,
    })).toBe(true);
    expect(shouldRunBendingProductRangePublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_PRODUCT_RANGE_RELEASE: BENDING_PRODUCT_RANGE_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunBendingProductRangePublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "false",
      ZYRON_BENDING_PRODUCT_RANGE_RELEASE: BENDING_PRODUCT_RANGE_RELEASE_APPROVAL,
    })).toBe(false);
  });
});
