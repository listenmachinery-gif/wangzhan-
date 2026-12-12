import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

describe("Foot Shear detail release gate", () => {
  it("runs only for the main-site production deployment", async () => {
    const releaseGate = await import("@/lib/deployment/foot-shear-detail-release-gate").catch(() => null);
    expect(releaseGate).not.toBeNull();
    if (!releaseGate) return;
    const mainProject = "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg";

    expect(releaseGate.shouldRunFootShearDetailRelease({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: mainProject,
    })).toBe(true);
    expect(releaseGate.shouldRunFootShearDetailRelease({ VERCEL_ENV: "preview" })).toBe(false);
    expect(releaseGate.shouldRunFootShearDetailRelease({})).toBe(false);
  });

  it("runs the one-time CMS publication after a successful production build", () => {
    const buildSource = readFileSync(resolve(process.cwd(), "scripts/vercel-build.ts"), "utf8");
    const packageSource = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8")) as { scripts: Record<string, string> };

    expect(buildSource).toContain('import { shouldRunFootShearDetailRelease } from "@/lib/deployment/foot-shear-detail-release-gate";');
    expect(buildSource).toContain('run("npm", ["run", "foot-shear-detail:publish", "--", "--apply"]);');
    expect(buildSource.indexOf('run("npm", ["run", "build"]);')).toBeLessThan(
      buildSource.indexOf('run("npm", ["run", "foot-shear-detail:publish", "--", "--apply"]);'),
    );
    expect(packageSource.scripts["foot-shear-detail:publish"]).toBe(
      "node --conditions=react-server --import tsx scripts/publish-foot-shear-product-detail.ts",
    );
  });
});
