import { describe, expect, it } from "vitest";

import {
  SHEARING_FAQ_RELEASE_APPROVAL,
  shouldRunShearingFaqPublication,
} from "@/lib/deployment/shearing-faq-publication-gate";

describe("shearing FAQ publication deployment gate", () => {
  it("opens only for the exact authorized production release", () => {
    expect(shouldRunShearingFaqPublication({})).toBe(false);
    expect(shouldRunShearingFaqPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_FAQ_RELEASE: SHEARING_FAQ_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunShearingFaqPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_FAQ_RELEASE: "wrong",
    })).toBe(false);
    expect(shouldRunShearingFaqPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_FAQ_RELEASE: SHEARING_FAQ_RELEASE_APPROVAL,
    })).toBe(true);
  });
});
