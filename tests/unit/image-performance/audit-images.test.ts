import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import sharp from "sharp";
import { afterEach, describe, expect, it } from "vitest";

import { auditImages, classifyImageRole } from "@/scripts/image-performance/audit-images";

const temporaryRoots: string[] = [];

afterEach(async () => {
  const { rm } = await import("node:fs/promises");
  await Promise.all(temporaryRoots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe("image performance audit", () => {
  it("records dimensions, alpha, byte size, role, and exact source references", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "zyron-image-audit-"));
    temporaryRoots.push(root);
    const publicDir = path.join(root, "public");
    const sourceDir = path.join(root, "components");
    await mkdir(path.join(publicDir, "products", "hero"), { recursive: true });
    await mkdir(sourceDir, { recursive: true });
    const imagePath = path.join(publicDir, "products", "hero", "machine-transparent.png");
    await sharp({
      create: { width: 320, height: 180, channels: 4, background: { r: 120, g: 130, b: 140, alpha: 0.5 } },
    }).png().toFile(imagePath);
    await writeFile(path.join(sourceDir, "Hero.tsx"), 'const src = "/products/hero/machine-transparent.png";');

    const report = await auditImages({ publicDir, sourceDirs: [sourceDir], thresholdBytes: 0 });

    expect(report.assets).toHaveLength(1);
    expect(report.assets[0]).toMatchObject({
      publicPath: "/products/hero/machine-transparent.png",
      width: 320,
      height: 180,
      hasAlpha: true,
      role: "hero",
      references: [path.join(sourceDir, "Hero.tsx")],
    });
    expect(report.assets[0].byteSize).toBeGreaterThan(0);
  });

  it("filters by the configured byte threshold", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "zyron-image-threshold-"));
    temporaryRoots.push(root);
    const publicDir = path.join(root, "public");
    await mkdir(publicDir, { recursive: true });
    await sharp({ create: { width: 20, height: 20, channels: 3, background: "white" } }).jpeg().toFile(path.join(publicDir, "small.jpg"));

    const report = await auditImages({ publicDir, sourceDirs: [], thresholdBytes: 1024 * 1024 });

    expect(report.assets).toEqual([]);
    expect(report.totalFiles).toBe(1);
  });

  it("classifies storefront image roles deterministically", () => {
    expect(classifyImageRole("/images/home/main-hero.webp", false)).toBe("hero");
    expect(classifyImageRole("/products/catalog/cnc-machine.png", true)).toBe("transparent-product");
    expect(classifyImageRole("/products/details/blade.jpg", false)).toBe("detail");
    expect(classifyImageRole("/products/materials/stainless-steel.jpg", false)).toBe("material");
    expect(classifyImageRole("/brand/icon.svg", true)).toBe("icon-logo");
  });
});
