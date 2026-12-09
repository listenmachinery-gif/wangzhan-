import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".css"]);
const IMAGE_URL = /(?:https?:\/\/|\/)[^'"`\s)]+?\.(?:png|jpe?g|webp|avif|gif|svg)(?:\?[^'"`\s)]*)?/gi;

type UsageRecord = {
  url: string;
  kind: "optimized-static" | "original-static" | "external";
  exists: boolean | null;
  byteSize: number | null;
  references: string[];
};

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const nested = await Promise.all(entries.map(async (entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  }));
  return nested.flat();
}

export function extractImageUrls(source: string) {
  return [...source.matchAll(IMAGE_URL)].map((match) => match[0]);
}

export async function auditFrontendImageUsage(rootDir: string) {
  const root = path.resolve(rootDir);
  const publicDir = path.join(root, "public");
  const sourceDirectories = ["app", "components", "data", "lib"].map((directory) => path.join(root, directory));
  const sourceFiles = (await Promise.all(sourceDirectories.map(walk)))
    .flat()
    .filter((file) => SOURCE_EXTENSIONS.has(path.extname(file).toLowerCase()))
    .filter((file) => !file.includes(`${path.sep}data${path.sep}generated${path.sep}`))
    .filter((file) => !file.endsWith(path.join("data", "static-asset-redirects.ts")));
  const references = new Map<string, Set<string>>();
  let dynamicMediaReferenceFiles = 0;
  let cssBackgroundFiles = 0;

  for (const file of sourceFiles) {
    const source = await readFile(file, "utf8");
    const relative = path.relative(root, file).split(path.sep).join("/");
    if (source.includes("/api/media/")) dynamicMediaReferenceFiles += 1;
    if (/background(?:-image|Image)\s*[:=]/.test(source)) cssBackgroundFiles += 1;
    for (const url of extractImageUrls(source)) {
      const clean = url.replace(/[),;]+$/, "");
      if (clean.includes("${")) continue;
      const files = references.get(clean) ?? new Set<string>();
      files.add(relative);
      references.set(clean, files);
    }
  }

  const assets: UsageRecord[] = [];
  for (const [url, files] of references) {
    const external = url.startsWith("http://") || url.startsWith("https://");
    const localPath = external ? null : path.join(publicDir, decodeURIComponent(url.split("?")[0].replace(/^\/+/, "")));
    const fileStat = localPath ? await stat(localPath).catch(() => null) : null;
    assets.push({
      url,
      kind: external ? "external" : url.startsWith("/_optimized/") ? "optimized-static" : "original-static",
      exists: external ? null : Boolean(fileStat?.isFile()),
      byteSize: fileStat?.isFile() ? fileStat.size : null,
      references: [...files].sort(),
    });
  }
  assets.sort((left, right) => left.kind.localeCompare(right.kind) || left.url.localeCompare(right.url));
  return {
    generatedAt: new Date().toISOString(),
    uniqueLiteralImageUrls: assets.length,
    optimizedStaticUrls: assets.filter((asset) => asset.kind === "optimized-static").length,
    originalStaticUrls: assets.filter((asset) => asset.kind === "original-static").length,
    externalUrls: assets.filter((asset) => asset.kind === "external").length,
    missingLocalUrls: assets.filter((asset) => asset.exists === false).length,
    dynamicMediaReferenceFiles,
    cssBackgroundFiles,
    assets,
  };
}

function csvCell(value: string | number | boolean | null) {
  const text = value === null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

async function main() {
  const rootDir = process.cwd();
  const report = await auditFrontendImageUsage(rootDir);
  const outputDir = path.join(rootDir, "docs", "performance");
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, "frontend-image-usage.json"), `${JSON.stringify(report, null, 2)}\n`);
  const rows = report.assets.map((asset) => [asset.url, asset.kind, asset.exists, asset.byteSize, asset.references.join(" | ")]);
  const csv = [["url", "kind", "exists", "byteSize", "references"], ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\n") + "\n";
  await writeFile(path.join(outputDir, "frontend-image-usage.csv"), csv);
  console.log(JSON.stringify({
    uniqueLiteralImageUrls: report.uniqueLiteralImageUrls,
    optimizedStaticUrls: report.optimizedStaticUrls,
    originalStaticUrls: report.originalStaticUrls,
    externalUrls: report.externalUrls,
    missingLocalUrls: report.missingLocalUrls,
    dynamicMediaReferenceFiles: report.dynamicMediaReferenceFiles,
  }));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  void main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
