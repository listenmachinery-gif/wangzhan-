import { mkdtemp, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { optimizePublicImages } from "../../../scripts/image-performance/optimize-public-images";

describe("public image optimizer", () => {
  it("creates an immutable derivative without touching the original", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "zyron-image-optimizer-"));
    const publicDir = path.join(root, "public");
    const sourceDir = path.join(root, "components");
    await mkdir(path.join(publicDir, "products"), { recursive: true });
    await mkdir(sourceDir, { recursive: true });
    const source = await sharp({
      create: { width: 1000, height: 800, channels: 4, background: { r: 90, g: 95, b: 100, alpha: 0.4 } },
    }).png().toBuffer();
    const sourcePath = path.join(publicDir, "products", "machine.png");
    await writeFile(sourcePath, source);
    await writeFile(path.join(sourceDir, "card.tsx"), 'export const image = "/products/machine.png";\n');

    const result = await optimizePublicImages({ rootDir: root, rewriteReferences: true });

    expect(await readFile(sourcePath)).toEqual(source);
    const derivative = path.join(publicDir, "_optimized", "products", "machine.webp");
    expect((await stat(derivative)).size).toBeLessThan(source.byteLength);
    expect(await readFile(path.join(sourceDir, "card.tsx"), "utf8")).toContain(
      '"/_optimized/products/machine.webp"',
    );
    expect(result.optimized).toHaveLength(1);
    expect(result.optimized[0]).toMatchObject({ originalPath: "/products/machine.png", hasAlpha: true });

    await optimizePublicImages({ rootDir: root, rewriteReferences: true });
    expect(await readFile(path.join(sourceDir, "card.tsx"), "utf8")).toBe(
      'export const image = "/_optimized/products/machine.webp";\n',
    );
  });
});
