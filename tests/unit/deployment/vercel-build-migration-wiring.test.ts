import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

describe("Vercel production migration wiring", () => {
  it("does not require the unrelated deployment data-task switch for an approved schema migration", () => {
    const source = readFileSync(resolve(process.cwd(), "scripts/vercel-build.ts"), "utf8");

    expect(source).toContain("if (shouldRunProductionMigrations(process.env))");
    expect(source).not.toContain("deploymentDataTasksEnabled && shouldRunProductionMigrations(process.env)");
  });
});
