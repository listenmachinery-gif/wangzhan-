// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NewsIndexPage } from "@/components/news/NewsIndexPage";
import { NewsArticlePage } from "@/components/news/NewsArticlePage";
import type { PublishedNewsArticle } from "@/lib/news/view";

const article: PublishedNewsArticle = {
  id: "article-1", href: "/news/press-brake-guide", slug: "press-brake-guide", category: "MACHINE_EXPERTISE",
  title: "Press Brake Selection Guide", excerpt: "A practical guide for production teams.", coverImage: "", coverAlt: "",
  authorName: "ZYRON Editorial Team", authorRole: "Machinery Specialists", publishDate: "2026-11-14", readTimeMinutes: 6,
  featured: true, keyTakeaways: ["Match the machine to the process."],
  blocks: [{ id: "machine-selection", type: "heading2", text: "Machine selection" }, { id: "intro", type: "paragraph", text: "Review material and working length." }],
  seo: { title: "Press Brake Selection Guide | ZYRON", description: "A practical press brake guide.", canonical: "/news/press-brake-guide", robotsIndex: true, openGraphImage: "", openGraphImageAlt: "" },
  publishedAt: new Date("2026-11-14T00:00:00Z"), updatedAt: new Date("2026-11-14T00:00:00Z"),
};

describe("news pages", () => {
  it("renders category navigation and published articles", () => {
    render(<NewsIndexPage articles={[article]} />);
    expect(screen.getByRole("heading", { level: 1, name: /news & insights/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Product Shipment" })).toHaveAttribute("href", "/news/product-shipment");
    expect(screen.getByRole("link", { name: /Press Brake Selection Guide/i })).toHaveAttribute("href", article.href);
  });

  it("renders semantic article content and table of contents", () => {
    render(<NewsArticlePage article={article} relatedArticles={[]} />);
    expect(screen.getByRole("heading", { level: 1, name: article.title })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "On this page" })).toHaveTextContent("Machine selection");
    expect(screen.getByRole("heading", { level: 2, name: "Machine selection" })).toHaveAttribute("id", "machine-selection");
  });
});
