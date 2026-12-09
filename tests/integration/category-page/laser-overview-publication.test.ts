import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { parsePageDocument } from "@/lib/services/page-service";
import { publishLaserOverview } from "@/scripts/publish-laser-overview";

describe("fiber laser overview publication", () => {
  beforeEach(async () => {
    await resetTestDatabase();
    await db.user.create({
      data: { email: "admin@zyroncnc.com", name: "Publisher", passwordHash: "test", isActive: true },
    });
    await db.productCategory.create({
      data: { slug: "laser-cutting-machines", name: "Laser Cutting Machines", summary: "Laser systems", description: "Laser systems", status: "PUBLISHED", publishedAt: new Date(), position: 1 },
    });
    const document = createDefaultCategoryPageDocument({
      id: "category-laser",
      slug: "laser-cutting-machines",
      name: "Fiber Laser Cutting Machine Series",
      summary: "Laser systems",
      description: "Laser systems",
      heroImage: "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
      capability: "Precision Fiber Laser Cutting",
    }, []);
    const currentDocument = {
      ...document,
      nodes: document.nodes.map((node) => node.type === "CATEGORY_HERO"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this hero" } }
        : node.type === "CATEGORY_OVERVIEW"
          ? {
            ...node,
            content: {
              ...(node.content as Record<string, unknown>),
              title: "Keep this overview copy",
              paragraphs: ["Keep this paragraph"],
              image: "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
              diagramPosition: "TOP",
              diagramAnnotations: [],
            },
          }
          : node),
    };
    await db.sitePage.create({
      data: {
        name: "Laser Cutting Machines Category Page",
        slug: "series-laser-cutting-machines",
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
    const env = { ...process.env, DATABASE_URL: process.env.DATABASE_URL, VERCEL_ENV: "production" };
    const beforePage = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-laser-cutting-machines" } });
    const before = parsePageDocument(beforePage.publishedContent);
    const beforeOtherModules = before.nodes.filter((node) => node.type !== "CATEGORY_OVERVIEW");
    const first = await publishLaserOverview({ database: db, env, apply: true });
    const second = await publishLaserOverview({ database: db, env, apply: true });

    expect(first.changed).toBe(true);
    expect(second.changed).toBe(false);
    const page = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-laser-cutting-machines" } });
    const published = parsePageDocument(page.publishedContent);
    expect(published.nodes.filter((node) => node.type !== "CATEGORY_OVERVIEW")).toEqual(beforeOtherModules);
    expect(published.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ title: "Keep this hero" });
    expect(published.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")?.content).toMatchObject({
      title: "Keep this overview copy",
      paragraphs: ["Keep this paragraph"],
      image: "/_optimized/products/laser/overview/fiber-laser-cutting-principle.webp",
      diagramPosition: "CENTER",
    });
    expect(await db.pageVersion.count()).toBe(1);
    expect(await db.auditLog.count({ where: { action: "page.publish-laser-overview" } })).toBe(1);
  });
});
