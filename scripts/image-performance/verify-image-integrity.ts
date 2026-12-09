import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

type ManifestEntry = {
  originalPath: string;
  optimizedPath: string;
  originalBytes: number;
  optimizedBytes: number;
  hasAlpha: boolean;
};

type Manifest = {
  optimized: ManifestEntry[];
};

async function main() {
  const root = process.cwd();
  const manifest = JSON.parse(
    await readFile(path.join(root, "data/generated/image-optimization-manifest.json"), "utf8"),
  ) as Manifest;
  const checks = [];

  for (const entry of manifest.optimized) {
    const originalFile = path.join(root, "public", entry.originalPath.replace(/^\/+/, ""));
    const optimizedFile = path.join(root, "public", entry.optimizedPath.replace(/^\/+/, ""));
    const [originalStats, optimizedStats, originalMetadata, optimizedMetadata, originalPixelStats, optimizedPixelStats] = await Promise.all([
      stat(originalFile),
      stat(optimizedFile),
      sharp(originalFile).metadata(),
      sharp(optimizedFile).metadata(),
      sharp(originalFile).stats(),
      sharp(optimizedFile).stats(),
    ]);
    const originalWidth = originalMetadata.width ?? 0;
    const originalHeight = originalMetadata.height ?? 0;
    const optimizedWidth = optimizedMetadata.width ?? 0;
    const optimizedHeight = optimizedMetadata.height ?? 0;
    const originalRatio = originalHeight ? originalWidth / originalHeight : 0;
    const optimizedRatio = optimizedHeight ? optimizedWidth / optimizedHeight : 0;
    const originalAlpha = originalPixelStats.channels[3];
    const optimizedAlpha = optimizedPixelStats.channels[3];
    const originalHasTransparency = Boolean(originalAlpha && originalAlpha.min < 255);
    const optimizedHasTransparency = Boolean(optimizedAlpha && optimizedAlpha.min < 255);
    const errors: string[] = [];

    if (optimizedStats.size >= originalStats.size) errors.push("optimized-file-not-smaller");
    if (optimizedWidth > originalWidth || optimizedHeight > originalHeight) errors.push("image-was-enlarged");
    if (Math.abs(originalRatio - optimizedRatio) > 0.005) errors.push("aspect-ratio-changed");
    if (originalHasTransparency && !optimizedHasTransparency) errors.push("transparent-pixels-lost");
    if (entry.hasAlpha !== Boolean(optimizedMetadata.hasAlpha)) errors.push("manifest-alpha-mismatch");

    checks.push({
      originalPath: entry.originalPath,
      optimizedPath: entry.optimizedPath,
      originalBytes: originalStats.size,
      optimizedBytes: optimizedStats.size,
      originalDimensions: `${originalWidth}x${originalHeight}`,
      optimizedDimensions: `${optimizedWidth}x${optimizedHeight}`,
      originalHasAlpha: Boolean(originalMetadata.hasAlpha),
      optimizedHasAlpha: Boolean(optimizedMetadata.hasAlpha),
      originalHasTransparency,
      optimizedHasTransparency,
      errors,
    });
  }

  const failures = checks.filter((check) => check.errors.length > 0);
  const report = {
    generatedAt: new Date().toISOString(),
    summary: {
      checked: checks.length,
      failures: failures.length,
      transparentImagesChecked: checks.filter((check) => check.originalHasTransparency).length,
      transparentImagesPreserved: checks.filter((check) => check.originalHasTransparency && check.optimizedHasTransparency).length,
      enlargedImages: checks.filter((check) => check.errors.includes("image-was-enlarged")).length,
      aspectRatioChanges: checks.filter((check) => check.errors.includes("aspect-ratio-changed")).length,
    },
    failures,
    checks,
  };
  const outputDir = path.join(root, "docs", "performance");
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, "image-integrity.json"), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report.summary));
  if (failures.length) process.exitCode = 1;
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
