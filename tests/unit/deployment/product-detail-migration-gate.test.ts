import { describe, expect, it } from "vitest";

import { shouldRunProductDetailMigration } from "@/lib/deployment/product-detail-migration-gate";

describe("product detail migration gate", () => {
  it("runs only inside a production deployment with a database", () => {
    expect(shouldRunProductDetailMigration({ VERCEL_ENV: "production", DATABASE_URL: "postgres://database" })).toBe(true);
    expect(shouldRunProductDetailMigration({ VERCEL_ENV: "preview", DATABASE_URL: "postgres://database" })).toBe(false);
    expect(shouldRunProductDetailMigration({ VERCEL_ENV: "production" })).toBe(false);
  });
});
