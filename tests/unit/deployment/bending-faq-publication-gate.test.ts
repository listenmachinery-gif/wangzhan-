import { describe, expect, it } from "vitest";

import {
  BENDING_FAQ_RELEASE_APPROVAL,
  shouldRunBendingFaqPublication,
} from "@/lib/deployment/bending-faq-publication-gate";

describe("bending FAQ publication gate", () => {
  it("stays closed unless the exact release is explicitly approved in production", () => {
    expect(shouldRunBendingFaqPublication({})).toBe(false);
    expect(shouldRunBendingFaqPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_FAQ_RELEASE: BENDING_FAQ_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunBendingFaqPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "false",
      ZYRON_BENDING_FAQ_RELEASE: BENDING_FAQ_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunBendingFaqPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_FAQ_RELEASE: "wrong-release",
    })).toBe(false);
    expect(shouldRunBendingFaqPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_FAQ_RELEASE: BENDING_FAQ_RELEASE_APPROVAL,
    })).toBe(true);
  });
});
