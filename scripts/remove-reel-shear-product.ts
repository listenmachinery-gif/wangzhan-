import { pathToFileURL } from "node:url";

import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@prisma/client";

import { shouldRunReelShearRemoval } from "@/lib/deployment/reel-shear-removal-gate";

const target = {
  productSlug: "reel-shear-beading-machine",
  productName: "Reel Shear Beading Machine",
  categorySlug: "shearing-machines",
  productPath: "/products/reel-shear-beading-machine",
  pageSlug: "product-reel-shear-beading-machine",
} as const;

type ProductReferenceTarget = { productId: string; productSlug: string };

function isDirectProductReference(value: unknown, reference: ProductReferenceTarget) {
  if (typeof value === "string") return value === `/products/${reference.productSlug}`;
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return item.productId === reference.productId
    || item.productSlug === reference.productSlug
    || item.slug === reference.productSlug
    || item.href === `/products/${reference.productSlug}`
    || item.url === `/products/${reference.productSlug}`
    || item.id === reference.productId;
}

export function sanitizeProductReferences(value: unknown, reference: ProductReferenceTarget): unknown {
  if (Array.isArray(value)) {
    return value
      .filter((item) => !isDirectProductReference(item, reference))
      .map((item) => sanitizeProductReferences(item, reference));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => [key, sanitizeProductReferences(item, reference)]));
  }
  return value;
}

function changed(left: unknown, right: unknown) {
  return JSON.stringify(left) !== JSON.stringify(right);
}

async function removeProduct(database: PrismaClient) {
  return database.$transaction(async (transaction) => {
    const product = await transaction.product.findUnique({
      where: { slug: target.productSlug },
      include: {
        category: { select: { slug: true } },
        _count: { select: { sections: true, models: true, leads: true, seoRecords: true, analyticsPageViews: true, analyticsEvents: true, shippingHighlights: true } },
      },
    });

    if (!product) {
      const page = await transaction.sitePage.findUnique({ where: { slug: target.pageSlug }, select: { id: true } });
      if (page) await transaction.mediaReference.deleteMany({ where: { entityType: "SitePage", entityId: page.id } });
      const [pages, seo] = await Promise.all([
        transaction.sitePage.deleteMany({ where: { slug: target.pageSlug } }),
        transaction.seoRecord.deleteMany({ where: { pathname: target.productPath } }),
      ]);
      return { found: false, pagesDeleted: pages.count, seoDeleted: seo.count };
    }

    if (product.name !== target.productName || product.category.slug !== target.categorySlug) {
      throw new Error("Production product identity did not match the approved deletion target.");
    }

    const reference = { productId: product.id, productSlug: product.slug };
    const [productPage, sitePages, pageVersions, navigationDocuments, navigationVersions] = await Promise.all([
      transaction.sitePage.findUnique({ where: { slug: target.pageSlug }, select: { id: true } }),
      transaction.sitePage.findMany({ where: { slug: { not: target.pageSlug } }, select: { id: true, draftContent: true, publishedContent: true } }),
      transaction.pageVersion.findMany({ select: { id: true, snapshot: true } }),
      transaction.navigationDocument.findMany({ select: { id: true, draftContent: true, publishedContent: true } }),
      transaction.navigationVersion.findMany({ select: { id: true, snapshot: true } }),
    ]);

    let documentsSanitized = 0;
    for (const page of sitePages) {
      const draftContent = sanitizeProductReferences(page.draftContent, reference);
      const publishedContent = page.publishedContent === null ? null : sanitizeProductReferences(page.publishedContent, reference);
      if (!changed(page.draftContent, draftContent) && !changed(page.publishedContent, publishedContent)) continue;
      await transaction.sitePage.update({
        where: { id: page.id },
        data: {
          draftContent: draftContent as Prisma.InputJsonValue,
          ...(publishedContent === null ? {} : { publishedContent: publishedContent as Prisma.InputJsonValue }),
          version: { increment: 1 },
        },
      });
      documentsSanitized += 1;
    }
    for (const version of pageVersions) {
      const snapshot = sanitizeProductReferences(version.snapshot, reference);
      if (!changed(version.snapshot, snapshot)) continue;
      await transaction.pageVersion.update({ where: { id: version.id }, data: { snapshot: snapshot as Prisma.InputJsonValue } });
      documentsSanitized += 1;
    }
    for (const navigation of navigationDocuments) {
      const draftContent = sanitizeProductReferences(navigation.draftContent, reference);
      const publishedContent = navigation.publishedContent === null ? null : sanitizeProductReferences(navigation.publishedContent, reference);
      if (!changed(navigation.draftContent, draftContent) && !changed(navigation.publishedContent, publishedContent)) continue;
      await transaction.navigationDocument.update({
        where: { id: navigation.id },
        data: {
          draftContent: draftContent as Prisma.InputJsonValue,
          ...(publishedContent === null ? {} : { publishedContent: publishedContent as Prisma.InputJsonValue }),
          version: { increment: 1 },
        },
      });
      documentsSanitized += 1;
    }
    for (const version of navigationVersions) {
      const snapshot = sanitizeProductReferences(version.snapshot, reference);
      if (!changed(version.snapshot, snapshot)) continue;
      await transaction.navigationVersion.update({ where: { id: version.id }, data: { snapshot: snapshot as Prisma.InputJsonValue } });
      documentsSanitized += 1;
    }

    if (productPage) await transaction.mediaReference.deleteMany({ where: { entityType: "SitePage", entityId: productPage.id } });
    await transaction.mediaReference.deleteMany({ where: { entityType: "Product", entityId: product.id } });
    const [aliases, finderEvents, page, seo] = await Promise.all([
      transaction.machineSearchAlias.deleteMany({ where: { targetId: product.id } }),
      transaction.machineFinderEvent.deleteMany({ where: { productId: product.id } }),
      transaction.sitePage.deleteMany({ where: { slug: target.pageSlug } }),
      transaction.seoRecord.deleteMany({ where: { OR: [{ productId: product.id }, { pathname: target.productPath }] } }),
    ]);
    await transaction.product.delete({ where: { id: product.id } });

    return {
      found: true,
      productId: product.id,
      relatedBeforeDelete: product._count,
      aliasesDeleted: aliases.count,
      finderEventsDeleted: finderEvents.count,
      pagesDeleted: page.count,
      seoDeleted: seo.count,
      documentsSanitized,
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 60_000 });
}

async function main() {
  if (!shouldRunReelShearRemoval(process.env) || !process.argv.includes("--apply")) {
    throw new Error("One-time Reel Shear Beading Machine removal gate is closed.");
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required.");
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const result = await removeProduct(database);
    console.log(`Reel Shear Beading Machine removal result: ${JSON.stringify(result)}`);
  } finally {
    await database.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Reel Shear Beading Machine removal failed.");
    process.exitCode = 1;
  });
}
