import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { SHEARING_OVERVIEW_DIAGRAM_CONTENT } from "@/lib/category-page/shearing-overview";
import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { SHEARING_OVERVIEW_RELEASE_APPROVAL } from "@/lib/deployment/shearing-overview-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";
import { publishShearingOverview } from "@/scripts/publish-shearing-overview";

describe("shearing overview publication", () => {
  beforeEach(async () => {
    await resetTestDatabase();
    await db.user.create({ data: { email: "admin@zyroncnc.com", name: "Publisher", passwordHash: "test", isActive: true } });
    await db.productCategory.create({
      data: { slug: "shearing-machines", name: "Shearing Machines", summary: "Shears", description: "Shears", status: "PUBLISHED", publishedAt: new Date(), position: 1 },
    });
    const document = createDefaultCategoryPageDocument({
      id: "category-shearing", slug: "shearing-machines", name: "Shearing Machines", summary: "Shears", description: "Shears",
      heroImage: "/products/shearing/hero.png", capability: "Sheet Metal Cutting",
    }, []);
    const currentDocument = {
      ...document,
      nodes: document.nodes.map((node) => node.type === "CATEGORY_HERO"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this hero" } }
        : node.type === "CATEGORY_OVERVIEW"
          ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this overview title", image: "/old.png" } }
          : node).concat({
            ...document.nodes.find((node) => node.id === "category-overview")!,
            id: "secondary-overview",
            content: {
              ...(document.nodes.find((node) => node.id === "category-overview")!.content as Record<string, unknown>),
              anchorId: "secondary-overview",
              title: "Keep secondary overview",
              image: "/secondary.png",
            },
          }),
    };
    await db.sitePage.create({
      data: {
        name: "Shearing Machines Category Page", slug: "series-shearing-machines", pageType: "CATEGORY", status: "PUBLISHED",
        version: 3, publishedVersion: 3, draftContent: currentDocument, publishedContent: currentDocument,
      },
    });
  });

  afterAll(() => db.$disconnect());

  it("publishes the centered annotated diagram idempotently and preserves authored copy", async () => {
    const env = {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL,
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_SHEARING_OVERVIEW_RELEASE: SHEARING_OVERVIEW_RELEASE_APPROVAL,
    };
    const first = await publishShearingOverview({ database: db, env, apply: true });
    const second = await publishShearingOverview({ database: db, env, apply: true });

    expect(first.changed).toBe(true);
    expect(second.changed).toBe(false);
    const page = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-shearing-machines" } });
    const published = parsePageDocument(page.publishedContent);
    expect(published.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ title: "Keep this hero" });
    expect(published.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")?.content).toMatchObject({
      title: "Keep this overview title",
      ...SHEARING_OVERVIEW_DIAGRAM_CONTENT,
    });
    expect(published.nodes.find((node) => node.id === "secondary-overview")?.content).toMatchObject({
      title: "Keep secondary overview",
      image: "/secondary.png",
    });
    expect(await db.pageVersion.count()).toBe(1);
    expect(await db.auditLog.count({ where: { action: "page.publish-shearing-overview" } })).toBe(1);
  });
});
