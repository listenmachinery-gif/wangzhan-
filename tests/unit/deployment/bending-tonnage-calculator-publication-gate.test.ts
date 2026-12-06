import { describe, expect, it } from "vitest";

import {
  BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL,
  shouldRunBendingTonnageCalculatorPublication,
} from "@/lib/deployment/bending-tonnage-calculator-publication-gate";
import { BENDING_CONTENT_PUBLICATION_COMMIT } from "@/lib/deployment/bending-content-commit-gate";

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

  it("opens once for the exact authorized production content-publication commit", () => {
    expect(shouldRunBendingTonnageCalculatorPublication({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_MESSAGE: BENDING_CONTENT_PUBLICATION_COMMIT,
    })).toBe(true);
    expect(shouldRunBendingTonnageCalculatorPublication({
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_MESSAGE: BENDING_CONTENT_PUBLICATION_COMMIT,
    })).toBe(false);
  });
});
