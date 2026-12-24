import { describe, expect, it } from "vitest";

import {
  createNewsArticleDocument,
  newsArticleContentSchema,
  newsPublicPathForPageSlug,
} from "@/lib/news/schema";

describe("news article content", () => {
  it("creates a publishable Machine Expertise article document", () => {
    const document = createNewsArticleDocument({
      title: "How to Select a Press Brake",
      slug: "how-to-select-a-press-brake",
      category: "MACHINE_EXPERTISE",
    });

    const node = document.nodes[0];
    const parsed = newsArticleContentSchema.parse(node.content);

    expect(node.type).toBe("NEWS_ARTICLE");
    expect(parsed.slug).toBe("how-to-select-a-press-brake");
    expect(parsed.category).toBe("MACHINE_EXPERTISE");
    expect(parsed.seo.canonical).toBe("/news/how-to-select-a-press-brake");
    expect(parsed.blocks[0]).toMatchObject({ type: "paragraph" });
  });

  it("rejects executable markup in article paragraphs", () => {
    const content = newsArticleContentSchema.parse(
      createNewsArticleDocument({ title: "Safe article", slug: "safe-article", category: "PRODUCT_SHIPMENT" }).nodes[0].content,
    );

    expect(() => newsArticleContentSchema.parse({
      ...content,
      blocks: [{ id: "bad", type: "paragraph", text: "<script>alert(1)</script>" }],
    })).toThrow();
  });

  it("maps internal news page slugs to stable public URLs", () => {
    expect(newsPublicPathForPageSlug("news-hydraulic-shear-shipment")).toBe("/news/hydraulic-shear-shipment");
    expect(newsPublicPathForPageSlug("news")).toBe("/news");
  });
});
