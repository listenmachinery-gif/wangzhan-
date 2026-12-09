import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { BENDING_OVERVIEW_RELEASE_APPROVAL } from "@/lib/deployment/bending-overview-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";
import { publishBendingOverview } from "@/scripts/publish-bending-overview";

describe("bending overview publication", () => {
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
      name: "Bending Machines",
      summary: "Press brakes",
      description: "Press brakes",
      heroImage: "/products/bending/hero.png",
      capability: "Sheet Metal Bending",
    }, []);
    const currentDocument = {
      ...document,
      nodes: document.nodes.map((node) => node.type === "CATEGORY_HERO"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this hero" } }
        : node.type === "CATEGORY_OVERVIEW"
          ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this overview copy", paragraphs: ["Keep this paragraph"], image: "/old.png", diagramPosition: "TOP", diagramAnnotations: [] } }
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

  it("publishes only the new overview diagram and is idempotent", async () => {
    const env = {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL,
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_OVERVIEW_RELEASE: BENDING_OVERVIEW_RELEASE_APPROVAL,
    };
    const first = await publishBendingOverview({ database: db, env, apply: true });
    const second = await publishBendingOverview({ database: db, env, apply: true });

    expect(first.changed).toBe(true);
    expect(second.changed).toBe(false);
    const page = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-bending-machines" } });
    const published = parsePageDocument(page.publishedContent);
    expect(published.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ title: "Keep this hero" });
    expect(published.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")?.content).toMatchObject({
      title: "Keep this overview copy",
      paragraphs: ["Keep this paragraph"],
      image: "/_optimized/products/bending/overview/press-brake-vs-sheet-metal-folding-machine.webp",
      diagramPosition: "CENTER",
    });
    expect(await db.pageVersion.count()).toBe(1);
    expect(await db.auditLog.count({ where: { action: "page.publish-bending-overview" } })).toBe(1);
  });
});
