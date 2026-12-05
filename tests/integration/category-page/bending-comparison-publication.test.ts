import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { BENDING_COMPARISON_TABLES } from "@/lib/category-page/bending-comparison";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { BENDING_COMPARISON_RELEASE_APPROVAL } from "@/lib/deployment/bending-comparison-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";
import { publishBendingComparison } from "@/scripts/publish-bending-comparison";

describe("bending comparison publication", () => {
  beforeEach(async () => {
    await resetTestDatabase();
    await db.user.create({
      data: { email: "admin@zyroncnc.com", name: "Publisher", passwordHash: "test", isActive: true },
    });
    await db.productCategory.create({
      data: { slug: "bending-machines", name: "Bending Machines", summary: "Press brakes", description: "Press brakes", status: "PUBLISHED", publishedAt: new Date(), position: 1 },
    });
    const document = createDefaultCategoryPageDocument({
      id: "category-bending",
      slug: "bending-machines",
      name: "Bending Machine Series",
      summary: "Press brakes",
      description: "Press brakes",
      heroImage: "/products/bending/hero.png",
      capability: "Sheet Metal Bending",
    }, []);
    const currentDocument = {
      ...document,
      nodes: document.nodes.map((node) => node.type === "CATEGORY_HERO"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this hero" } }
        : node.type === "CATEGORY_COMPARISON"
          ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this comparison heading" } }
          : node),
    };
    await db.sitePage.create({
      data: {
        name: "Bending Machines Category Page",
        slug: "series-bending-machines",
        pageType: "CATEGORY",
        status: "PUBLISHED",
        version: 3,
        publishedVersion: 3,
        draftContent: currentDocument,
        publishedContent: currentDocument,
      },
    });
  });

  afterAll(() => db.$disconnect());

  it("publishes two independent tables while preserving the module heading and other modules", async () => {
    const env = {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL,
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_COMPARISON_RELEASE: BENDING_COMPARISON_RELEASE_APPROVAL,
    };
    const first = await publishBendingComparison({ database: db, env, apply: true });
    const second = await publishBendingComparison({ database: db, env, apply: true });

    expect(first.changed).toBe(true);
    expect(second.changed).toBe(false);
    const page = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-bending-machines" } });
    const published = parsePageDocument(page.publishedContent);
    expect(published.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ title: "Keep this hero" });
    const comparison = published.nodes.find((node) => node.type === "CATEGORY_COMPARISON")?.content as {
      title: string;
      comparisonTables: unknown[];
    };
    expect(comparison.title).toBe("Keep this comparison heading");
    expect(comparison.comparisonTables).toEqual(BENDING_COMPARISON_TABLES);
    expect(await db.pageVersion.count()).toBe(1);
    expect(await db.auditLog.count({ where: { action: "page.publish-bending-comparison" } })).toBe(1);
  });
});
