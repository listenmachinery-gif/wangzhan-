import { describe, expect, it } from "vitest";

import {
  BENDING_COMPARISON_RELEASE_APPROVAL,
  shouldRunBendingComparisonPublication,
} from "@/lib/deployment/bending-comparison-publication-gate";

describe("bending comparison publication gate", () => {
  it("opens only for the explicitly approved production release", () => {
    expect(shouldRunBendingComparisonPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_COMPARISON_RELEASE: BENDING_COMPARISON_RELEASE_APPROVAL,
    })).toBe(true);
    expect(shouldRunBendingComparisonPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_COMPARISON_RELEASE: BENDING_COMPARISON_RELEASE_APPROVAL,
    })).toBe(false);
  });
});
