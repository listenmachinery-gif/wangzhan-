import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL } from "@/lib/deployment/bending-tonnage-calculator-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";
import { publishBendingTonnageCalculator } from "@/scripts/publish-bending-tonnage-calculator";

describe("bending tonnage calculator publication", () => {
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
        : node.type === "CATEGORY_SHEARING_SELECTOR"
          ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Legacy selector" } }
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

  it("publishes the calculator idempotently while preserving every other module", async () => {
    const env = {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL,
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_TONNAGE_CALCULATOR_RELEASE: BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL,
    };
    const first = await publishBendingTonnageCalculator({ database: db, env, apply: true });
    const second = await publishBendingTonnageCalculator({ database: db, env, apply: true });

    expect(first.changed).toBe(true);
    expect(second.changed).toBe(false);
    const page = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-bending-machines" } });
    const published = parsePageDocument(page.publishedContent);
    expect(published.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ title: "Keep this hero" });
    expect(published.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR")?.content).toMatchObject({
      layout: "PRESS_BRAKE_TONNAGE_CALCULATOR",
      title: "Press Brake Bending Force Calculator",
      anchorId: "machine-selector",
    });
    expect(await db.pageVersion.count()).toBe(1);
    expect(await db.auditLog.count({ where: { action: "page.publish-bending-tonnage-calculator" } })).toBe(1);
  });

  it("preserves unrelated unpublished edits and keeps the page in draft status", async () => {
    const page = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-bending-machines" } });
    const draft = parsePageDocument(page.draftContent);
    const published = parsePageDocument(page.publishedContent);
    const withHeroTitle = (document: typeof draft, title: string) => ({
      ...document,
      nodes: document.nodes.map((node) => node.type === "CATEGORY_HERO"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), title } }
        : node),
    });
    await db.sitePage.update({
      where: { id: page.id },
      data: {
        status: "DRAFT",
        draftContent: withHeroTitle(draft, "Unpublished hero edit"),
        publishedContent: withHeroTitle(published, "Published hero"),
      },
    });

    await publishBendingTonnageCalculator({
      database: db,
      env: {
        ...process.env,
        DATABASE_URL: process.env.DATABASE_URL,
        VERCEL_ENV: "production",
        ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
        ZYRON_BENDING_TONNAGE_CALCULATOR_RELEASE: BENDING_TONNAGE_CALCULATOR_RELEASE_APPROVAL,
      },
      apply: true,
    });

    const updated = await db.sitePage.findUniqueOrThrow({ where: { id: page.id } });
    expect(updated.status).toBe("DRAFT");
    expect(parsePageDocument(updated.draftContent).nodes.find((node) => node.type === "CATEGORY_HERO")?.content)
      .toMatchObject({ title: "Unpublished hero edit" });
    expect(parsePageDocument(updated.publishedContent).nodes.find((node) => node.type === "CATEGORY_HERO")?.content)
      .toMatchObject({ title: "Published hero" });
  });
});
