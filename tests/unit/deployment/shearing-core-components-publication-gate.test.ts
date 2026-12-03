import { describe, expect, it } from "vitest";

import {
  SHEARING_CORE_COMPONENTS_RELEASE_APPROVAL,
  shouldRunShearingCoreComponentsPublication,
} from "@/lib/deployment/shearing-core-components-publication-gate";

describe("shearing Core Components publication deployment gate", () => {
  it("opens only for the exact authorized production release", () => {
    expect(shouldRunShearingCoreComponentsPublication({})).toBe(false);
    expect(shouldRunShearingCoreComponentsPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_CORE_COMPONENTS_RELEASE: SHEARING_CORE_COMPONENTS_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunShearingCoreComponentsPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_CORE_COMPONENTS_RELEASE: "wrong",
    })).toBe(false);
    expect(shouldRunShearingCoreComponentsPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_CORE_COMPONENTS_RELEASE: SHEARING_CORE_COMPONENTS_RELEASE_APPROVAL,
    })).toBe(true);
  });
});
