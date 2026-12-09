import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import sharp from "sharp";

import {
  createOptimizedImageDerivative,
  optimizedPublicPath,
  type ImageOptimizationRole,
} from "../../lib/media/image-optimization";
import { classifyImageRole } from "./audit-images";

type OptimizationEntry = {
  originalPath: string;
  optimizedPath: string;
  format: string;
  width: number;
  height: number;
  hasAlpha: boolean;
  role: ImageOptimizationRole;
  originalBytes: number;
  optimizedBytes: number;
  savingsPercent: number;
  profile: string;
};

type OptimizePublicImagesOptions = {
  rootDir: string;
  rewriteReferences?: boolean;
};

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".json"]);

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const nested = await Promise.all(entries.map(async (entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_optimized" || entry.name === "node_modules" || entry.name === ".next") return [];
      return walk(target);
    }
    return [target];
  }));
  return nested.flat();
}

function mimeTypeFor(extension: string) {
  if (extension === ".png") return "image/png";
  if (extension === ".webp") return "image/webp";
  return "image/jpeg";
}

function optimizationRole(role: ReturnType<typeof classifyImageRole>): ImageOptimizationRole {
  return role === "detail" ? "product-detail" : role;
}

function csvCell(value: string | number | boolean) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function escapeRegularExpression(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function rewriteOptimizedImageReferences(text: string, entries: OptimizationEntry[]) {
  let nextText = text.replace(/(?:\/_optimized){2,}\//g, "/_optimized/");
  for (const entry of entries) {
    const source = escapeRegularExpression(entry.originalPath);
    nextText = nextText.replace(new RegExp(`(?<!/_optimized)${source}`, "g"), entry.optimizedPath);
  }
  return nextText;
}

export function optimizationCsv(entries: OptimizationEntry[]) {
  const rows = entries.map((entry) => [
    entry.originalPath,
    entry.optimizedPath,
    entry.format,
    entry.width,
    entry.height,
    entry.hasAlpha,
    entry.role,
    entry.originalBytes,
    entry.optimizedBytes,
    entry.savingsPercent,
    entry.profile,
  ]);
  return [
    ["originalPath", "optimizedPath", "format", "width", "height", "hasAlpha", "role", "originalBytes", "optimizedBytes", "savingsPercent", "profile"],
    ...rows,
  ].map((row) => row.map(csvCell).join(",")).join("\n") + "\n";
}

export async function optimizePublicImages(options: OptimizePublicImagesOptions) {
  const rootDir = path.resolve(options.rootDir);
  const publicDir = path.join(rootDir, "public");
  const imageFiles = (await walk(publicDir)).filter((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()));
  const optimized: OptimizationEntry[] = [];

  for (const filePath of imageFiles) {
    const extension = path.extname(filePath).toLowerCase();
    const originalPath = `/${path.relative(publicDir, filePath).split(path.sep).join("/")}`;
    const bytes = await readFile(filePath);
    const metadata = await sharp(bytes, { animated: true, failOn: "none" }).metadata().catch(() => undefined);
    const role = optimizationRole(classifyImageRole(originalPath, metadata?.hasAlpha ?? false));
    const result = await createOptimizedImageDerivative({ bytes, mimeType: mimeTypeFor(extension), role }).catch(() => null);
    if (!result) continue;

    const optimizedPath = optimizedPublicPath(originalPath);
    const derivativePath = path.join(publicDir, optimizedPath.replace(/^\/+/, ""));
    await mkdir(path.dirname(derivativePath), { recursive: true });
    await writeFile(derivativePath, result.bytes);
    optimized.push({
      originalPath,
      optimizedPath,
      format: extension.slice(1),
      width: result.width,
      height: result.height,
      hasAlpha: result.hasAlpha,
      role,
      originalBytes: result.originalBytes,
      optimizedBytes: result.optimizedBytes,
      savingsPercent: result.savingsPercent,
      profile: result.profile,
    });
  }

  if (options.rewriteReferences !== false && optimized.length > 0) {
    const sourceDirectories = ["app", "components", "data", "lib"].map((directory) => path.join(rootDir, directory));
    const sourceFiles = (await Promise.all(sourceDirectories.map(walk))).flat().filter((file) => {
      if (!SOURCE_EXTENSIONS.has(path.extname(file).toLowerCase())) return false;
      return !file.endsWith(path.join("data", "static-asset-redirects.ts"));
    });

    for (const sourceFile of sourceFiles) {
      const originalText = await readFile(sourceFile, "utf8");
      const nextText = rewriteOptimizedImageReferences(originalText, optimized);
      if (nextText !== originalText) await writeFile(sourceFile, nextText);
    }
  }

  return {
    optimized,
    originalBytes: optimized.reduce((sum, entry) => sum + entry.originalBytes, 0),
    optimizedBytes: optimized.reduce((sum, entry) => sum + entry.optimizedBytes, 0),
  };
}

async function main() {
  const rootDir = process.cwd();
  const result = await optimizePublicImages({ rootDir, rewriteReferences: true });
  const reportDir = path.join(rootDir, "docs", "performance");
  const dataDir = path.join(rootDir, "data", "generated");
  await mkdir(reportDir, { recursive: true });
  await mkdir(dataDir, { recursive: true });
  await writeFile(path.join(reportDir, "image-optimization-results.csv"), optimizationCsv(result.optimized));
  await writeFile(path.join(dataDir, "image-optimization-manifest.json"), `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify({
    optimized: result.optimized.length,
    originalBytes: result.originalBytes,
    optimizedBytes: result.optimizedBytes,
    savingsPercent: result.originalBytes === 0 ? 0 : Number(((1 - result.optimizedBytes / result.originalBytes) * 100).toFixed(2)),
  }));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  void main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
