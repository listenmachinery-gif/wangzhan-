import { describe, expect, it } from "vitest";

import {
  UNIFIED_CATEGORY_PAGES_RELEASE_APPROVAL,
  shouldRunUnifiedCategoryPagesPublication,
} from "@/lib/deployment/unified-category-pages-publication-gate";

describe("unified category pages publication deployment gate", () => {
  it("opens only for the exact authorized production release", () => {
    expect(shouldRunUnifiedCategoryPagesPublication({})).toBe(false);
    expect(shouldRunUnifiedCategoryPagesPublication({
      VERCEL_ENV: "preview",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_UNIFIED_CATEGORY_PAGES_RELEASE: UNIFIED_CATEGORY_PAGES_RELEASE_APPROVAL,
    })).toBe(false);
    expect(shouldRunUnifiedCategoryPagesPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_UNIFIED_CATEGORY_PAGES_RELEASE: "wrong",
    })).toBe(false);
    expect(shouldRunUnifiedCategoryPagesPublication({
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_UNIFIED_CATEGORY_PAGES_RELEASE: UNIFIED_CATEGORY_PAGES_RELEASE_APPROVAL,
    })).toBe(true);
  });
});
