import { stat, readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import sharp from "sharp";

export type ImageRole = "hero" | "transparent-product" | "detail" | "material" | "thumbnail" | "icon-logo" | "other";

export type ImageAuditAsset = {
  filePath: string;
  publicPath: string;
  format: string;
  width: number | null;
  height: number | null;
  hasAlpha: boolean;
  byteSize: number;
  role: ImageRole;
  references: string[];
};

export type ImageAuditReport = {
  generatedAt: string;
  publicDir: string;
  thresholdBytes: number;
  totalFiles: number;
  totalBytes: number;
  assets: ImageAuditAsset[];
};

export type AuditImagesOptions = {
  publicDir: string;
  sourceDirs: string[];
  thresholdBytes?: number;
};

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif"]);
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".prisma", ".md"]);

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const nested = await Promise.all(entries.map(async (entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  }));
  return nested.flat();
}

export function classifyImageRole(publicPath: string, hasAlpha: boolean): ImageRole {
  const normalized = publicPath.toLowerCase();
  if (/\b(hero|banner|background|series-heroes)\b/.test(normalized)) return "hero";
  if (/\b(icon|logo|favicon|diagram|principle|map)\b/.test(normalized)) return "icon-logo";
  if (/\b(detail|details|component|control|blade|gauge|assembly)\b/.test(normalized)) return "detail";
  if (/\b(material|materials|application|applications|workshop)\b/.test(normalized)) return "material";
  if (hasAlpha && /\b(product|products|catalog|machine|machines|range|featured)\b/.test(normalized)) return "transparent-product";
  if (/\b(thumbnail|thumb|card|catalog|range)\b/.test(normalized)) return "thumbnail";
  return "other";
}

function csvCell(value: string | number | boolean | null) {
  const text = value === null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function imageAuditCsv(report: ImageAuditReport) {
  const header = ["publicPath", "format", "width", "height", "hasAlpha", "byteSize", "kilobytes", "role", "references"];
  const rows = report.assets.map((asset) => [
    asset.publicPath,
    asset.format,
    asset.width,
    asset.height,
    asset.hasAlpha,
    asset.byteSize,
    (asset.byteSize / 1024).toFixed(1),
    asset.role,
    asset.references.join(" | "),
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n") + "\n";
}

export async function auditImages(options: AuditImagesOptions): Promise<ImageAuditReport> {
  const publicDir = path.resolve(options.publicDir);
  const thresholdBytes = options.thresholdBytes ?? 200 * 1024;
  const allFiles = (await walk(publicDir)).filter((filePath) => IMAGE_EXTENSIONS.has(path.extname(filePath).toLowerCase()));
  const sourceFiles = (await Promise.all(options.sourceDirs.map((directory) => walk(path.resolve(directory)))))
    .flat()
    .filter((filePath) => SOURCE_EXTENSIONS.has(path.extname(filePath).toLowerCase()));
  const sourceTexts = await Promise.all(sourceFiles.map(async (filePath) => ({ filePath, text: await readFile(filePath, "utf8") })));
  let totalBytes = 0;
  const assets: ImageAuditAsset[] = [];

  for (const filePath of allFiles) {
    const fileStat = await stat(filePath);
    totalBytes += fileStat.size;
    if (fileStat.size <= thresholdBytes) continue;
    const publicPath = `/${path.relative(publicDir, filePath).split(path.sep).join("/")}`;
    const metadata = await sharp(filePath, { animated: true, failOn: "none" }).metadata().catch(() => undefined);
    const hasAlpha = metadata?.hasAlpha ?? false;
    assets.push({
      filePath,
      publicPath,
      format: metadata?.format ?? path.extname(filePath).slice(1).toLowerCase(),
      width: metadata?.width ?? null,
      height: metadata?.height ?? null,
      hasAlpha,
      byteSize: fileStat.size,
      role: classifyImageRole(publicPath, hasAlpha),
      references: sourceTexts
        .filter(({ text }) => text.includes(publicPath))
        .map(({ filePath: sourcePath }) => sourcePath)
        .sort(),
    });
  }

  assets.sort((left, right) => right.byteSize - left.byteSize || left.publicPath.localeCompare(right.publicPath));
  return {
    generatedAt: new Date().toISOString(),
    publicDir,
    thresholdBytes,
    totalFiles: allFiles.length,
    totalBytes,
    assets,
  };
}

async function main() {
  const cwd = process.cwd();
  const report = await auditImages({
    publicDir: path.join(cwd, "public"),
    sourceDirs: ["app", "components", "lib", "data", "scripts", "prisma", "tests"].map((directory) => path.join(cwd, directory)),
  });
  const outputDirectory = path.join(cwd, "docs", "performance");
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(path.join(outputDirectory, "image-audit-before.csv"), imageAuditCsv(report));
  await writeFile(path.join(outputDirectory, "image-audit-baseline.json"), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ totalFiles: report.totalFiles, totalBytes: report.totalBytes, overThreshold: report.assets.length }));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  void main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
