import { pathToFileURL } from "node:url";
import { Prisma, type PrismaClient } from "@prisma/client";
import { applyLaserProductRangeToDocument } from "@/lib/category-page/laser-product-range";
import { db } from "@/lib/db/client";
import { shouldRunLaserProductRangePublication } from "@/lib/deployment/laser-product-range-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";

const PAGE_SLUG = "series-laser-cutting-machines";
type PublishEnvironment = Record<string, string | undefined>;
const canonical = (value: unknown): unknown => Array.isArray(value) ? value.map(canonical) : value && typeof value === "object"
  ? Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, canonical(item)])) : value;
const sameValue = (left: unknown, right: unknown) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
const asJson = (value: unknown) => value as Prisma.InputJsonValue;

export async function publishLaserProductRange({ database, env, apply = false }: { database: PrismaClient; env: PublishEnvironment; apply?: boolean }) {
  if (!apply) throw new Error("Laser product range publisher is in preview mode. Pass --apply to write.");
  if (!shouldRunLaserProductRangePublication(env)) throw new Error("Laser product range production publication gate is closed; no content was changed.");
  const email = env.TARGET_ADMIN_EMAIL?.trim().toLowerCase() || "admin@zyroncnc.com";
  const administrator = await database.user.findUnique({ where: { email } });
  if (!administrator?.isActive) throw new Error(`Active publishing administrator not found: ${email}`);
  return database.$transaction(async (transaction) => {
    const page = await transaction.sitePage.findUnique({ where: { slug: PAGE_SLUG } });
    if (!page?.publishedContent) throw new Error(`Published category page not found or empty: ${PAGE_SLUG}`);
    const draft = parsePageDocument(page.draftContent);
    const published = parsePageDocument(page.publishedContent);
    const nextDraft = applyLaserProductRangeToDocument(draft);
    const nextPublished = applyLaserProductRangeToDocument(published);
    if (sameValue(draft, nextDraft) && sameValue(published, nextPublished)) return { changed: false, pageId: page.id, pageVersion: page.version };
    const nextVersion = page.version + 1;
    const publishedAt = new Date();
    const updated = await transaction.sitePage.updateMany({ where: { id: page.id, version: page.version }, data: {
      draftContent: asJson(nextDraft), publishedContent: asJson(nextPublished), status: "PUBLISHED", version: nextVersion,
      publishedVersion: nextVersion, publishedAt,
    } });
    if (updated.count !== 1) throw new Error("Category page changed during publication. Re-run after reviewing the latest version.");
    await transaction.pageVersion.create({ data: { pageId: page.id, version: nextVersion, snapshot: asJson(nextPublished), action: "PUBLISH", createdById: administrator.id, publishedAt } });
    await transaction.auditLog.create({ data: {
      actorId: administrator.id, action: "page.publish-laser-product-range", entityType: "SitePage", entityId: page.id,
      before: asJson({ version: page.version, publishedVersion: page.publishedVersion }),
      after: asJson({ version: nextVersion, publishedVersion: nextVersion, updatedModule: "CATEGORY_PRODUCT_SERIES" }),
    } });
    return { changed: true, pageId: page.id, pageVersion: nextVersion };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}

async function main() {
  try {
    const result = await publishLaserProductRange({ database: db, env: process.env, apply: process.argv.includes("--apply") });
    console.log(`Laser product range ${result.changed ? "published" : "already current or administrator-customized"}: page=${result.pageId} version=${result.pageVersion}`);
  } finally { await db.$disconnect(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "Laser product range publication failed."); process.exitCode = 1; });
}
