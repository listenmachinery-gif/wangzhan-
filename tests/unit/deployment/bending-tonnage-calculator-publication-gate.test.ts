import { describe, expect, it } from "vitest";

import {
  BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL,
  shouldRunBendingTonnageCalculatorPublication,
} from "@/lib/deployment/bending-tonnage-calculator-publication-gate";

describe("bending tonnage calculator publication gate", () => {
  it("opens only for the explicitly approved production release", () => {
    expect(shouldRunBendingTonnageCalculatorPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_TONNAGE_CALCULATOR_RELEASE: BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL,
    })).toBe(true);
    expect(shouldRunBendingTonnageCalculatorPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_TONNAGE_CALCULATOR_RELEASE: BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL,
    })).toBe(false);
  });
});
