import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/news/repository", () => ({
  listPublishedNewsArticles: async () => [{
    id: "published-article", title: "A published insight", excerpt: "Description",
    href: "/news/published-insight", category: "MACHINE_EXPERTISE", coverImage: "", coverAlt: "",
  }],
  resolveArticlePresentation: (value: unknown) => value,
}));
vi.mock("@/lib/news/settings-repository", () => ({ getNewsSettings: async () => ({ value: {} }) }));

import { connectHomepageNews } from "@/lib/news/homepage";
import { homepageRedesignDocument } from "@/lib/homepage/homepage-content";
import { getComponentDefinition } from "@/lib/page-builder/registry";

describe("homepage article integration", () => {
  it("keeps the managed news section renderable when a published article has no cover", async () => {
    const document = await connectHomepageNews(homepageRedesignDocument);
    const node = document.nodes.find((item) => item.type === "HOME_NEWS_INSIGHTS");
    const parsed = getComponentDefinition("HOME_NEWS_INSIGHTS")?.contentSchema.safeParse(node?.content);
    expect(parsed?.success).toBe(true);
    expect(parsed?.data).toMatchObject({ items: [{ href: "/news/published-insight", image: "" }] });
  });
});
