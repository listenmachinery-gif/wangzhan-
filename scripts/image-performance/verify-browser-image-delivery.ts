import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { chromium, type Page } from "@playwright/test";

type DeliveryRecord = {
  pagePath: string;
  viewport: "desktop" | "mobile";
  requestUrl: string;
  status: number;
  contentType: string;
  cacheControl: string;
  transferBytes: number;
  optimizedSource: boolean;
};

async function scrollPage(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let position = 0; position < height; position += 720) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), position);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(600);
}

async function main() {
  const baseUrl = process.env.IMAGE_QA_BASE_URL ?? "http://localhost:3100";
  const pages = [
    "/",
    "/products/series/shearing-machines",
    "/products/hydraulic-guillotine-shear",
    "/products/series/bending-machines",
    "/products/series/laser-cutting-machines",
  ];
  const viewports = [
    { name: "desktop" as const, width: 1440, height: 1000, deviceScaleFactor: 1 },
    { name: "mobile" as const, width: 390, height: 844, deviceScaleFactor: 1 },
  ];
  const browser = await chromium.launch({ headless: true });
  const records: DeliveryRecord[] = [];
  const pageResults: Array<Record<string, unknown>> = [];

  try {
    for (const viewport of viewports) {
      for (const pagePath of pages) {
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: viewport.deviceScaleFactor,
          userAgent: viewport.name === "mobile"
            ? "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"
            : undefined,
        });
        const page = await context.newPage();
        const pending: Promise<void>[] = [];
        page.on("response", (response) => {
          if (response.request().resourceType() !== "image") return;
          pending.push((async () => {
            const headers = response.headers();
            const body = await response.body().catch(() => Buffer.alloc(0));
            const requestUrl = response.url();
            const decoded = decodeURIComponent(requestUrl);
            records.push({
              pagePath,
              viewport: viewport.name,
              requestUrl,
              status: response.status(),
              contentType: headers["content-type"] ?? "",
              cacheControl: headers["cache-control"] ?? "",
              transferBytes: body.byteLength,
              optimizedSource: decoded.includes("/_optimized/") || requestUrl.includes("/api/media/"),
            });
          })());
        });
        const response = await page.goto(`${baseUrl}${pagePath}`, { waitUntil: "load", timeout: 60_000 });
        await scrollPage(page);
        await Promise.all(pending);
        const images = await page.locator("img").evaluateAll((nodes) => nodes.map((node) => ({
          src: (node as HTMLImageElement).currentSrc || (node as HTMLImageElement).src,
          alt: (node as HTMLImageElement).alt,
          naturalWidth: (node as HTMLImageElement).naturalWidth,
          naturalHeight: (node as HTMLImageElement).naturalHeight,
          displayWidth: Math.round((node as HTMLImageElement).getBoundingClientRect().width),
          displayHeight: Math.round((node as HTMLImageElement).getBoundingClientRect().height),
          loading: (node as HTMLImageElement).loading,
          complete: (node as HTMLImageElement).complete,
        })));
        pageResults.push({
          pagePath,
          viewport: viewport.name,
          status: response?.status() ?? 0,
          imageElements: images.length,
          brokenImages: images.filter((image) => !image.complete || image.naturalWidth === 0),
          images,
        });
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }

  const uniqueRecords = [...new Map(records.map((record) => [
    `${record.pagePath}|${record.viewport}|${record.requestUrl}`,
    record,
  ])).values()];
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    summary: {
      pages: pageResults.length,
      imageRequests: uniqueRecords.length,
      optimizedImageRequests: uniqueRecords.filter((record) => record.optimizedSource).length,
      webpOrAvifResponses: uniqueRecords.filter((record) => /image\/(?:webp|avif)/.test(record.contentType)).length,
      failedImageRequests: uniqueRecords.filter((record) => record.status >= 400).length,
      brokenImageElements: pageResults.reduce((sum, page) => sum + (page.brokenImages as unknown[]).length, 0),
      desktopTransferBytes: uniqueRecords.filter((record) => record.viewport === "desktop").reduce((sum, record) => sum + record.transferBytes, 0),
      mobileTransferBytes: uniqueRecords.filter((record) => record.viewport === "mobile").reduce((sum, record) => sum + record.transferBytes, 0),
    },
    requests: uniqueRecords,
    pages: pageResults,
  };
  const outputDir = path.join(process.cwd(), "docs", "performance");
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, "browser-image-delivery.json"), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report.summary));
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
