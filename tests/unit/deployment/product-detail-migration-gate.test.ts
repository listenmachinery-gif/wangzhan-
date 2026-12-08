import { describe, expect, it } from "vitest";

import { shouldRunProductDetailMigration } from "@/lib/deployment/product-detail-migration-gate";

describe("product detail migration gate", () => {
  it("does not rerun the completed migration during ordinary production builds", () => {
    expect(shouldRunProductDetailMigration({ VERCEL_ENV: "production", DATABASE_URL: "postgres://database" })).toBe(false);
    expect(shouldRunProductDetailMigration({
      VERCEL_ENV: "production",
      DATABASE_URL: "postgres://database",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_PRODUCT_DETAIL_MIGRATION_RELEASE: "APPROVED_2026_12_08_PRODUCT_DETAIL_MIGRATION",
    })).toBe(true);
    expect(shouldRunProductDetailMigration({ VERCEL_ENV: "preview", DATABASE_URL: "postgres://database" })).toBe(false);
    expect(shouldRunProductDetailMigration({ VERCEL_ENV: "production" })).toBe(false);
  });
});
