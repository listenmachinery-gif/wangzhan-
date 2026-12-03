import { pathToFileURL } from "node:url";

import { Prisma, type PrismaClient } from "@prisma/client";

import { ensureShearingRangeModelsAndSelectorLink } from "@/lib/category-page/shearing-range-models-document";
import { db } from "@/lib/db/client";
import { shouldRunShearingRangeModelsPublication } from "@/lib/deployment/shearing-range-models-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";

const PAGE_SLUG = "series-shearing-machines";

type PublishEnvironment = Record<string, string | undefined>;

function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalJson(item)]),
    );
  }
  return value;
}

function sameValue(left: unknown, right: unknown) {
  return JSON.stringify(canonicalJson(left)) === JSON.stringify(canonicalJson(right));
}

function asJson(value: unknown) {
  return value as Prisma.InputJsonValue;
}

export async function publishShearingRangeModels({
  database,
  env,
  apply = false,
}: {
  database: PrismaClient;
  env: PublishEnvironment;
  apply?: boolean;
}) {
  if (!apply) throw new Error("Shearing range-model publisher is in preview mode. Pass --apply to write.");
  if (!shouldRunShearingRangeModelsPublication(env)) {
    throw new Error("Shearing range-model production approval gate is closed; no content was changed.");
  }
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required for Shearing range-model publication.");

  const email = env.TARGET_ADMIN_EMAIL?.trim().toLowerCase() || "admin@zyroncnc.com";
  const administrator = await database.user.findUnique({ where: { email } });
  if (!administrator?.isActive) throw new Error(`Active publishing administrator not found: ${email}`);

  return database.$transaction(async (transaction) => {
    const page = await transaction.sitePage.findUnique({ where: { slug: PAGE_SLUG } });
    if (!page) throw new Error(`Published category page not found: ${PAGE_SLUG}`);
    if (!page.publishedContent) throw new Error(`Category page has no published content: ${PAGE_SLUG}`);

    const currentDraft = parsePageDocument(page.draftContent);
    const currentPublished = parsePageDocument(page.publishedContent);
    const nextDraft = ensureShearingRangeModelsAndSelectorLink(currentDraft);
    const nextPublished = ensureShearingRangeModelsAndSelectorLink(currentPublished);
    const changed = !sameValue(currentDraft, nextDraft) || !sameValue(currentPublished, nextPublished);
    if (!changed) return { changed: false, pageId: page.id, pageVersion: page.version };

    const nextVersion = page.version + 1;
    const publishedAt = new Date();
    const updated = await transaction.sitePage.updateMany({
      where: { id: page.id, version: page.version },
      data: {
        draftContent: asJson(nextDraft),
        publishedContent: asJson(nextPublished),
        version: nextVersion,
        publishedVersion: nextVersion,
        publishedAt,
      },
    });
    if (updated.count !== 1) throw new Error("Category page changed during publication. Re-run after reviewing the latest version.");

    await transaction.pageVersion.create({
      data: {
        pageId: page.id,
        version: nextVersion,
        snapshot: asJson(nextPublished),
        action: "PUBLISH",
        createdById: administrator.id,
        publishedAt,
      },
    });
    await transaction.auditLog.create({
      data: {
        actorId: administrator.id,
        action: "page.publish-shearing-range-models",
        entityType: "SitePage",
        entityId: page.id,
        before: asJson({ version: page.version, publishedVersion: page.publishedVersion }),
        after: asJson({
          version: nextVersion,
          publishedVersion: nextVersion,
          module: "CATEGORY_PRODUCT_SERIES",
          comparisonCtaHref: "#machine-selector",
        }),
      },
    });

    return { changed: true, pageId: page.id, pageVersion: nextVersion };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}

async function main() {
  try {
    const result = await publishShearingRangeModels({
      database: db,
      env: process.env,
      apply: process.argv.includes("--apply"),
    });
    console.log(
      `Shearing range models ${result.changed ? "published" : "already current"}: page=${result.pageId} version=${result.pageVersion}`,
    );
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Shearing range-model publication failed.");
    process.exitCode = 1;
  });
}
