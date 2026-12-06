import { describe, expect, it } from "vitest";

import {
  createShearingFaqContent,
  ensureShearingFaqModule,
} from "@/lib/category-page/shearing-faq-document";
import { categoryFaqContentSchema } from "@/lib/category-page/schemas";
import type { PageDocument } from "@/lib/page-builder/schema";
import { toPublicCategoryFaqContent } from "@/lib/category-page/shearing-faq";

describe("shearing FAQ document", () => {
  it("imports every supplied category and question without exposing the private note as public copy", () => {
    const content = categoryFaqContentSchema.parse(createShearingFaqContent());

    expect(content.eyebrow).toBe("KNOWLEDGE CENTER / FAQ");
    expect(content.title).toBe("Shearing Machine FAQs");
    expect(content.categories).toHaveLength(6);
    expect(content.categories.flatMap((category) => category.items)).toHaveLength(30);
    expect(content.defaultOpenItem).toBe("q01");
    expect(content.categories[2]?.items[2]).toMatchObject({
      id: "q13",
      internalNote: expect.stringContaining("authoritative model record"),
    });
    expect(content.cta).toMatchObject({
      primaryHref: "/contact?category=shearing-machines",
      secondaryHref: "#machine-selector",
    });
    expect(JSON.stringify(toPublicCategoryFaqContent(content))).not.toContain("internalNote");
    expect(JSON.stringify(toPublicCategoryFaqContent(content))).not.toContain("authoritative model record");
  });

  it("inserts the FAQ once, directly after the selector", () => {
    const source: PageDocument = {
      schemaVersion: 1,
      renderMode: "REPLACE_LEGACY",
      nodes: [
        { id: "comparison", type: "CATEGORY_COMPARISON", content: {}, style: {} },
        { id: "selector", type: "CATEGORY_SHEARING_SELECTOR", content: {}, style: {} },
        { id: "applications", type: "CATEGORY_APPLICATIONS", content: {}, style: {} },
      ],
    };

    const once = ensureShearingFaqModule(source);
    const twice = ensureShearingFaqModule(once);

    expect(once.nodes.map((node) => node.type)).toEqual([
      "CATEGORY_COMPARISON",
      "CATEGORY_SHEARING_SELECTOR",
      "CATEGORY_FAQ",
      "CATEGORY_APPLICATIONS",
    ]);
    expect(twice.nodes.filter((node) => node.type === "CATEGORY_FAQ")).toHaveLength(1);
    expect(twice).toEqual(once);
  });
});
