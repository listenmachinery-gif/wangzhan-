import { Prisma } from "@prisma/client";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { importLegacyCatalogue } from "@/lib/migration/catalogue-importer";
import { readLegacyCatalogue } from "@/lib/migration/legacy-product-reader";
import { parsePageDocument } from "@/lib/services/page-service";
import { migrateUnifiedProductDetailPages } from "@/scripts/migrate-unified-product-detail-pages";

const completeSections = [
  { type: "OVERVIEW", content: { title: "Machine Overview", paragraphs: ["Verified working principle."] } },
  { type: "ADVANTAGES", content: { title: "Core Advantages", items: [{ title: "Rigid frame", text: "Verified frame construction." }] } },
  { type: "DETAIL_GALLERY", content: { title: "Product Details", items: [{ title: "Frame", text: "Verified component.", image: "/products/frame.png", alt: "Machine frame" }] } },
  { type: "MATERIAL_GUIDANCE", content: { title: "Material Versatility", materials: ["Mild steel"], verified: true } },
  { type: "TECHNICAL", content: { title: "Technical Specifications", columns: [{ key: "model", label: "Model", unit: "" }], rows: [{ model: "VM-100" }] } },
  { type: "OPTION_CAROUSEL", content: { title: "Optional Configurations", items: [{ title: "Safety guard", text: "Verified option." }] } },
  { type: "APPLICATIONS", content: { title: "Industry Applications", items: [{ title: "Cabinets", text: "Cabinet production." }] } },
  { type: "CTA", content: { title: "Request a Quote", paragraphs: ["Discuss verified requirements."] } },
] as const;

describe("product detail production migration", () => {
  beforeEach(async () => {
    await resetTestDatabase();
    const [role, user, category] = await Promise.all([
      db.role.create({ data: { key: "SUPER_ADMIN", name: "Super Administrator" } }),
      db.user.create({ data: { email: "admin@zyroncnc.com", name: "Publisher", passwordHash: "test", isActive: true } }),
      db.productCategory.create({ data: { name: "Verified Machines", slug: "verified-machines", status: "PUBLISHED", publishedAt: new Date() } }),
    ]);
    await db.userRole.create({ data: { userId: user.id, roleId: role.id } });
    await db.product.create({
      data: {
        categoryId: category.id,
        name: "Verified Machine",
        slug: "verified-machine",
        summary: "Verified machine summary.",
        status: "PUBLISHED",
        publishedAt: new Date(),
        sections: {
          create: completeSections.map((section, position) => ({
            type: section.type,
            position,
            content: section.content as Prisma.InputJsonValue,
          })),
        },
      },
    });
    await db.product.create({
      data: {
        categoryId: category.id,
        name: "Review Machine",
        slug: "review-machine",
        summary: "Incomplete source data.",
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });
  });

  afterAll(() => db.$disconnect());

  it("publishes only generated pages backed by complete verified source data", async () => {
    const report = await migrateUnifiedProductDetailPages({
      database: db,
      apply: true,
      publishReady: true,
    });

    expect(report).toMatchObject({
      totalProducts: 2,
      readyCount: 1,
      needsReviewCount: 1,
    });
    expect(report.publishedPageIds).toHaveLength(1);

    const ready = await db.sitePage.findUniqueOrThrow({ where: { slug: "product-verified-machine" } });
    expect(ready.status).toBe("PUBLISHED");
    expect(parsePageDocument(ready.publishedContent).nodes).toEqual([
      expect.objectContaining({ type: "PRODUCT_DETAIL_PAGE" }),
    ]);

    const review = await db.sitePage.findUniqueOrThrow({ where: { slug: "product-review-machine" } });
    expect(review.status).toBe("DRAFT");
    expect(review.publishedContent).toBeNull();

    const reviewProduct = await db.product.findUniqueOrThrow({ where: { slug: "review-machine" } });
    await db.productSection.createMany({
      data: completeSections.map((section, position) => ({
        productId: reviewProduct.id,
        type: section.type,
        position,
        content: section.content as Prisma.InputJsonValue,
      })),
    });

    const refreshed = await migrateUnifiedProductDetailPages({
      database: db,
      apply: true,
      publishReady: true,
    });
    expect(refreshed).toMatchObject({
      totalProducts: 2,
      updateCount: 1,
      preservedCount: 1,
      readyCount: 2,
      needsReviewCount: 0,
    });
    expect(refreshed.publishedPageIds).toHaveLength(1);
    await expect(db.sitePage.findUniqueOrThrow({ where: { slug: "product-review-machine" } }))
      .resolves.toMatchObject({ status: "PUBLISHED" });

    const idempotent = await migrateUnifiedProductDetailPages({
      database: db,
      apply: true,
      publishReady: true,
    });
    expect(idempotent).toMatchObject({ createCount: 0, updateCount: 0, preservedCount: 2 });
    expect(idempotent.publishedPageIds).toHaveLength(0);
  });

  it("migrates the complete legacy catalogue without aborting production", async () => {
    await resetTestDatabase();
    const [role, user] = await Promise.all([
      db.role.create({ data: { key: "ADMIN", name: "Administrator" } }),
      db.user.create({ data: { email: "admin@zyroncnc.com", name: "Publisher", passwordHash: "test", isActive: true } }),
    ]);
    await db.userRole.create({ data: { userId: user.id, roleId: role.id } });
    const catalogue = await readLegacyCatalogue({ includePageContent: true });
    await importLegacyCatalogue({ database: db, catalogue, write: true });

    const report = await migrateUnifiedProductDetailPages({ database: db, apply: true, publishReady: true });

    expect(report.totalProducts).toBeGreaterThan(0);
    expect(report.readyCount).toBe(report.totalProducts);
    expect(report.needsReviewCount).toBe(0);
    expect(report.publishedPageIds).toHaveLength(report.totalProducts);
    expect(report.createdPageIds.length + report.updatedPageIds.length + report.preservedCount).toBe(report.totalProducts);

    const publishedPages = await db.sitePage.count({
      where: {
        pageType: "PRODUCT",
        slug: { startsWith: "product-" },
        status: "PUBLISHED",
        publishedContent: { not: Prisma.DbNull },
      },
    });
    expect(publishedPages).toBe(report.totalProducts);
  });
});
