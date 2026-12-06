import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { BENDING_FAQ_RELEASE_APPROVAL } from "@/lib/deployment/bending-faq-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";
import { publishBendingFaq } from "@/scripts/publish-bending-faq";

describe("bending FAQ publication", () => {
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
        : node.type === "CATEGORY_FAQ"
          ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Legacy FAQ", categories: [] } }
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

  it("publishes only the FAQ idempotently and records one version and audit entry", async () => {
    const env = {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL,
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_FAQ_RELEASE: BENDING_FAQ_RELEASE_APPROVAL,
    };
    const first = await publishBendingFaq({ database: db, env, apply: true });
    const second = await publishBendingFaq({ database: db, env, apply: true });

    expect(first.changed).toBe(true);
    expect(second.changed).toBe(false);
    const page = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-bending-machines" } });
    const published = parsePageDocument(page.publishedContent);
    const faq = published.nodes.find((node) => node.type === "CATEGORY_FAQ");
    const faqContent = faq?.content as { title?: string; categories?: Array<{ items?: unknown[] }> };

    expect(published.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ title: "Keep this hero" });
    expect(faqContent.title).toBe("Press Brake & Sheet Metal Folding Machine FAQs");
    expect(faqContent.categories).toHaveLength(6);
    expect(faqContent.categories?.flatMap((category) => category.items ?? [])).toHaveLength(30);
    expect(page.version).toBe(4);
    expect(await db.pageVersion.count()).toBe(1);
    expect(await db.auditLog.count({ where: { action: "page.publish-bending-faq" } })).toBe(1);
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

    await publishBendingFaq({
      database: db,
      env: {
        ...process.env,
        DATABASE_URL: process.env.DATABASE_URL,
        VERCEL_ENV: "production",
        ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
        ZYRON_BENDING_FAQ_RELEASE: BENDING_FAQ_RELEASE_APPROVAL,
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
