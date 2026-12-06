import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { UNIFIED_CATEGORY_PAGES_RELEASE_APPROVAL } from "@/lib/deployment/unified-category-pages-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";
import {
  publishUnifiedCategoryPages,
  UNIFIED_CATEGORY_PAGE_SLUGS,
} from "@/scripts/publish-unified-category-pages";

const expectedTypes = [
  "CATEGORY_HERO",
  "CATEGORY_STICKY_NAV",
  "CATEGORY_OVERVIEW",
  "CATEGORY_PRODUCT_SERIES",
  "CATEGORY_COMPARISON",
  "CATEGORY_SHEARING_SELECTOR",
  "CATEGORY_CORE_COMPONENT_SHOWCASE",
  "CATEGORY_FAQ",
  "CATEGORY_APPLICATIONS",
  "CATEGORY_INQUIRY",
];

describe("unified category-page publication", () => {
  beforeEach(async () => {
    await resetTestDatabase();
    await db.user.create({
      data: { email: "admin@zyroncnc.com", name: "Publisher", passwordHash: "test", isActive: true },
    });
    await db.productCategory.createMany({
      data: UNIFIED_CATEGORY_PAGE_SLUGS.map((slug, index) => ({
        slug,
        name: slug.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" "),
        summary: `Production solutions for ${slug}.`,
        description: `Published category content for ${slug}.`,
        status: "PUBLISHED",
        position: index,
      })),
    });
  });

  afterAll(() => db.$disconnect());

  it("publishes seven independent validated pages and is idempotent", async () => {
    const env = {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL,
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_UNIFIED_CATEGORY_PAGES_RELEASE: UNIFIED_CATEGORY_PAGES_RELEASE_APPROVAL,
    };
    const first = await publishUnifiedCategoryPages({ database: db, env, apply: true });
    const second = await publishUnifiedCategoryPages({ database: db, env, apply: true });

    expect(first).toHaveLength(7);
    expect(first.every((item) => item.changed)).toBe(true);
    expect(second.every((item) => !item.changed)).toBe(true);

    const pages = await db.sitePage.findMany({
      where: { slug: { in: UNIFIED_CATEGORY_PAGE_SLUGS.map((slug) => `series-${slug}`) } },
      orderBy: { slug: "asc" },
    });
    expect(pages).toHaveLength(7);
    for (const page of pages) {
      expect(page.status).toBe("PUBLISHED");
      expect(page.publishedVersion).toBe(1);
      expect(parsePageDocument(page.publishedContent).nodes.map((node) => node.type)).toEqual(expectedTypes);
    }
    expect(await db.pageVersion.count()).toBe(7);
    expect(await db.auditLog.count({ where: { action: "page.publish-unified-category-layout" } })).toBe(7);
  });
});
