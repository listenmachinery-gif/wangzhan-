import { pathToFileURL } from "node:url";

import { Prisma, type PrismaClient } from "@prisma/client";

import { productCategories as legacyCategories, products as legacyProducts } from "@/data/products";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";
import { db } from "@/lib/db/client";
import { shouldRunUnifiedCategoryPagesPublication } from "@/lib/deployment/unified-category-pages-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";

export const UNIFIED_CATEGORY_PAGE_SLUGS = [
  "bending-machines",
  "laser-cutting-machines",
  "plate-rolling-machines",
  "press-machines",
  "rectangular-duct-production",
  "round-duct-production",
  "shredders",
] as const;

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

function buildContext(row: {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  description: string | null;
  products: Array<{ id: string; slug: string; name: string; summary: string }>;
}): { category: CategoryPageCategory; products: CategoryPageProduct[] } {
  const legacyCategory = legacyCategories.find((category) => category.id === row.slug);
  const fallbackImage = "/products/product-center-hero.png";
  return {
    category: {
      id: row.id,
      slug: row.slug,
      name: row.name,
      summary: row.summary,
      description: row.description,
      heroImage: legacyCategory?.heroImage ?? fallbackImage,
      capability: legacyCategory?.capability ?? row.summary ?? row.name,
    },
    products: row.products.map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      summary: product.summary,
      image: legacyProducts.find((item) => item.id === product.slug)?.image ?? fallbackImage,
    })),
  };
}

export async function publishUnifiedCategoryPages({
  database,
  env,
  apply = false,
}: {
  database: PrismaClient;
  env: PublishEnvironment;
  apply?: boolean;
}) {
  if (!apply) throw new Error("Unified category-page publisher is in preview mode. Pass --apply to write.");
  if (!shouldRunUnifiedCategoryPagesPublication(env)) {
    throw new Error("Unified category-page production approval gate is closed; no content was changed.");
  }
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required for unified category-page publication.");

  const email = env.TARGET_ADMIN_EMAIL?.trim().toLowerCase() || "admin@zyroncnc.com";
  const administrator = await database.user.findUnique({ where: { email } });
  if (!administrator?.isActive) throw new Error(`Active publishing administrator not found: ${email}`);

  const categoryRows = await database.productCategory.findMany({
    where: { slug: { in: [...UNIFIED_CATEGORY_PAGE_SLUGS] } },
    select: {
      id: true,
      slug: true,
      name: true,
      summary: true,
      description: true,
      products: {
        where: { status: { not: "ARCHIVED" } },
        select: { id: true, slug: true, name: true, summary: true },
        orderBy: [{ position: "asc" }, { slug: "asc" }],
      },
    },
  });
  const rowsBySlug = new Map(categoryRows.map((row) => [row.slug, row]));
  const missing = UNIFIED_CATEGORY_PAGE_SLUGS.filter((slug) => !rowsBySlug.has(slug));
  if (missing.length) throw new Error(`Missing product categories: ${missing.join(", ")}`);

  const results: Array<{ slug: string; changed: boolean; pageId: string; pageVersion: number }> = [];
  for (const slug of UNIFIED_CATEGORY_PAGE_SLUGS) {
    const row = rowsBySlug.get(slug)!;
    const context = buildContext(row);
    const document = parsePageDocument(createDefaultCategoryPageDocument(context.category, context.products));
    const pageSlug = `series-${slug}`;

    const result = await database.$transaction(async (transaction) => {
      const existing = await transaction.sitePage.findUnique({ where: { slug: pageSlug } });
      if (!existing) {
        const publishedAt = new Date();
        const page = await transaction.sitePage.create({
          data: {
            name: `${row.name} Category Page`,
            slug: pageSlug,
            pageType: "CATEGORY",
            status: "PUBLISHED",
            draftContent: asJson(document),
            publishedContent: asJson(document),
            version: 1,
            publishedVersion: 1,
            publishedAt,
          },
        });
        await transaction.pageVersion.create({
          data: { pageId: page.id, version: 1, snapshot: asJson(document), action: "PUBLISH", createdById: administrator.id, publishedAt },
        });
        await transaction.auditLog.create({
          data: {
            actorId: administrator.id,
            action: "page.publish-unified-category-layout",
            entityType: "SitePage",
            entityId: page.id,
            before: Prisma.JsonNull,
            after: asJson({ version: 1, categorySlug: slug, moduleCount: document.nodes.length }),
          },
        });
        return { changed: true, pageId: page.id, pageVersion: 1 };
      }

      if (sameValue(existing.draftContent, document) && sameValue(existing.publishedContent, document)) {
        return { changed: false, pageId: existing.id, pageVersion: existing.version };
      }

      const nextVersion = existing.version + 1;
      const publishedAt = new Date();
      const updated = await transaction.sitePage.updateMany({
        where: { id: existing.id, version: existing.version },
        data: {
          status: "PUBLISHED",
          draftContent: asJson(document),
          publishedContent: asJson(document),
          version: nextVersion,
          publishedVersion: nextVersion,
          publishedAt,
        },
      });
      if (updated.count !== 1) throw new Error(`Category page changed during publication: ${pageSlug}`);
      await transaction.pageVersion.create({
        data: { pageId: existing.id, version: nextVersion, snapshot: asJson(document), action: "PUBLISH", createdById: administrator.id, publishedAt },
      });
      await transaction.auditLog.create({
        data: {
          actorId: administrator.id,
          action: "page.publish-unified-category-layout",
          entityType: "SitePage",
          entityId: existing.id,
          before: asJson({ version: existing.version, publishedVersion: existing.publishedVersion }),
          after: asJson({ version: nextVersion, categorySlug: slug, moduleCount: document.nodes.length }),
        },
      });
      return { changed: true, pageId: existing.id, pageVersion: nextVersion };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    results.push({ slug, ...result });
  }

  return results;
}

async function main() {
  try {
    const results = await publishUnifiedCategoryPages({
      database: db,
      env: process.env,
      apply: process.argv.includes("--apply"),
    });
    console.log(JSON.stringify(results, null, 2));
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Unified category-page publication failed.");
    process.exitCode = 1;
  });
}

