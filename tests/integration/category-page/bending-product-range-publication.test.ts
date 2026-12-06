import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { BENDING_PRODUCT_RANGE_ITEMS } from "@/lib/category-page/bending-product-range";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { BENDING_PRODUCT_RANGE_RELEASE_APPROVAL } from "@/lib/deployment/bending-product-range-publication-gate";
import { parsePageDocument } from "@/lib/services/page-service";
import { publishBendingProductRange } from "@/scripts/publish-bending-product-range";

const products = BENDING_PRODUCT_RANGE_ITEMS.map((item, index) => ({
  id: `product-${index + 1}`,
  slug: `bending-product-${index + 1}`,
  name: item.name,
  summary: `Legacy summary ${index + 1}`,
  image: `/legacy-${index + 1}.png`,
}));

describe("bending product range publication", () => {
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
    }, products);
    const currentDocument = {
      ...document,
      nodes: document.nodes.map((node) => node.type === "CATEGORY_HERO"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this hero" } }
        : node.type === "CATEGORY_PRODUCT_SERIES"
          ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this range title" } }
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

  it("publishes only the seven bending cards and is idempotent", async () => {
    const env = {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL,
      VERCEL_ENV: "production",
      ZYRON_PRODUCTION_CHANGE_AUTHORIZED: "true",
      ZYRON_BENDING_PRODUCT_RANGE_RELEASE: BENDING_PRODUCT_RANGE_RELEASE_APPROVAL,
    };
    const first = await publishBendingProductRange({ database: db, env, apply: true });
    const second = await publishBendingProductRange({ database: db, env, apply: true });

    expect(first.changed).toBe(true);
    expect(second.changed).toBe(false);
    const page = await db.sitePage.findUniqueOrThrow({ where: { slug: "series-bending-machines" } });
    const published = parsePageDocument(page.publishedContent);
    expect(published.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ title: "Keep this hero" });
    const range = published.nodes.find((node) => node.type === "CATEGORY_PRODUCT_SERIES")?.content as {
      title: string;
      manualItems: Array<{ model: string; subtitle: string; image: string }>;
    };
    expect(range.title).toBe("Keep this range title");
    expect(range.manualItems.map((item) => item.model)).toEqual(["WE67K", "WC67K", "WC67Y", "HWS", "DWS", "QWS", "WS"]);
    expect(range.manualItems.map((item) => item.image)).toEqual(products.map((product) => product.image));
    expect(await db.pageVersion.count()).toBe(1);
    expect(await db.auditLog.count({ where: { action: "page.publish-bending-product-range" } })).toBe(1);
  });
});
