import { describe, expect, it } from "vitest";

import { createNewsArticleDocument } from "@/lib/news/schema";
import { publishedNewsFromPageRow } from "@/lib/news/view";

describe("published news view", () => {
  it("turns a published SitePage snapshot into a public article", () => {
    const article = publishedNewsFromPageRow({
      id: "page-1",
      slug: "news-new-shear-shipment",
      status: "PUBLISHED",
      publishedAt: new Date("2026-11-14T08:00:00.000Z"),
      updatedAt: new Date("2026-11-14T09:00:00.000Z"),
      publishedContent: createNewsArticleDocument({
        title: "Hydraulic Shear Shipment Completed",
        slug: "new-shear-shipment",
        category: "PRODUCT_SHIPMENT",
      }),
    });

    expect(article).toMatchObject({
      id: "page-1",
      href: "/news/new-shear-shipment",
      category: "PRODUCT_SHIPMENT",
      title: "Hydraulic Shear Shipment Completed",
    });
  });

  it("does not expose drafts or malformed article snapshots", () => {
    expect(publishedNewsFromPageRow({
      id: "draft",
      slug: "news-draft",
      status: "DRAFT",
      publishedAt: null,
      updatedAt: new Date(),
      publishedContent: null,
    })).toBeNull();
  });

  it("keeps the published snapshot visible while a new draft is being edited", () => {
    const snapshot = createNewsArticleDocument({
      title: "Previously published article",
      slug: "shipment-update",
      category: "PRODUCT_SHIPMENT",
    });
    const row = {
      id: "article", slug: "news-shipment-update", status: "DRAFT",
      publishedAt: new Date(), updatedAt: new Date(), publishedContent: snapshot,
    };
    expect(publishedNewsFromPageRow(row)?.title).toBe("Previously published article");
    expect(publishedNewsFromPageRow({ ...row, status: "ARCHIVED" })).toBeNull();
    expect(publishedNewsFromPageRow({ ...row, publishedContent: { nodes: {} } })).toBeNull();
  });
});
