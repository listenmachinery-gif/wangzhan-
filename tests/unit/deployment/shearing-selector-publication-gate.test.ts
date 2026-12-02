import { describe, expect, it } from "vitest";

import {
  SHEARING_SELECTOR_RELEASE_APPROVAL,
  shouldRunShearingSelectorPublication,
} from "@/lib/deployment/shearing-selector-publication-gate";

describe("shearing selector publication deployment gate", () => {
  it("stays closed unless this exact production release is authorized", () => {
    expect(shouldRunShearingSelectorPublication({})).toBe(false);
    expect(shouldRunShearingSelectorPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_SELECTOR_RELEASE: SHEARING_SELECTOR_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunShearingSelectorPublication({
      VERCEL_ENV: "production",
      ZYRON_SHEARING_SELECTOR_RELEASE: SHEARING_SELECTOR_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunShearingSelectorPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_SELECTOR_RELEASE: "wrong",
    })).toBe(false);
  });

  it("opens for the approved one-time release", () => {
    expect(shouldRunShearingSelectorPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_SELECTOR_RELEASE: SHEARING_SELECTOR_RELEASE_APPROVAL,
    })).toBe(true);
  });
});
