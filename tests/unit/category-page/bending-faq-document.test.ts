import { describe, expect, it } from "vitest";

import {
  applyBendingFaqToDocument,
  createBendingFaqContent,
} from "@/lib/category-page/bending-faq-document";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { categoryFaqContentSchema } from "@/lib/category-page/schemas";
import { toPublicCategoryFaqContent } from "@/lib/category-page/shearing-faq";
import type { CategoryPageCategory } from "@/lib/category-page/types";
import type { PageDocument } from "@/lib/page-builder/schema";

const bendingCategory: CategoryPageCategory = {
  id: "category-bending",
  slug: "bending-machines",
  name: "Bending Machines",
  summary: "Sheet metal bending and folding equipment.",
  description: "Industrial press brake and folding solutions.",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Forming",
};

describe("bending FAQ document", () => {
  it("contains the complete supplied copy in six five-question categories", () => {
    const content = categoryFaqContentSchema.parse(createBendingFaqContent());
    const items = content.categories.flatMap((category) => category.items);

    expect(content).toMatchObject({
      eyebrow: "KNOWLEDGE CENTER / FAQ",
      title: "Press Brake & Sheet Metal Folding Machine FAQs",
      subtitle: "Engineering Knowledge. Informed Bending Decisions.",
      description: "Explore expert answers on CNC press brakes, hydraulic bending technology, sheet metal folding machines, tooling, bending capacity and precision control. Compare machine types, understand key technical differences and select the right solution for your forming requirements.",
      searchPlaceholder: "Search technical questions...",
      defaultOpenItem: "bq01",
    });
    expect(content.categories.map((category) => category.title)).toEqual([
      "Machine Fundamentals",
      "Machine Selection",
      "Materials & Bending Capacity",
      "Bending Accuracy & Quality",
      "Tooling, Control & Maintenance",
      "Purchasing & Production",
    ]);
    expect(content.categories).toHaveLength(6);
    expect(content.categories.every((category) => category.items.length === 5)).toBe(true);
    expect(items).toHaveLength(30);
    expect(new Set(content.categories.map((category) => category.id))).toHaveLength(6);
    expect(new Set(items.map((item) => item.id))).toHaveLength(30);
    expect(items[0]).toMatchObject({
      id: "bq01",
      question: "What is a press brake machine?",
      answer: expect.stringContaining("upper punch and a lower die"),
    });
    expect(items[29]).toMatchObject({
      id: "bq30",
      question: "What information is needed to request a press brake or sheet metal folding machine quotation?",
      answer: expect.stringContaining("preferred CNC functions, tooling and automation requirements"),
    });
    expect(content.cta).toEqual({
      heading: "Need a more specific bending solution?",
      description: "Share your material, thickness, bending length and part drawing with our engineering team.",
      primaryLabel: "Talk to an Engineer",
      primaryHref: "/contact?category=bending-machines",
      secondaryLabel: "Explore Our Machines",
      secondaryHref: "#product-range",
    });
  });

  it("uses only verified internal links and keeps administrator notes private", () => {
    const content = categoryFaqContentSchema.parse(createBendingFaqContent());
    const relatedHrefs = content.categories
      .flatMap((category) => category.items)
      .map((item) => item.relatedHref)
      .filter(Boolean);

    expect(relatedHrefs).toEqual(expect.arrayContaining([
      "/products/nc-hydraulic-press-brake",
      "/products/electro-hydraulic-servo-cnc-press-brake",
      "/products/hydraulic-sheet-metal-folding-machine",
      "#machine-selector",
    ]));
    expect(relatedHrefs.every((href) => href.startsWith("/products/") || href === "#machine-selector")).toBe(true);
    expect(JSON.stringify(toPublicCategoryFaqContent(content))).not.toContain("internalNote");
  });

  it("rejects duplicate category and question ids used by accordion state and aria controls", () => {
    const duplicateCategory = structuredClone(createBendingFaqContent());
    duplicateCategory.categories[1]!.id = duplicateCategory.categories[0]!.id;
    const duplicateQuestion = structuredClone(createBendingFaqContent());
    duplicateQuestion.categories[1]!.items[0]!.id = duplicateQuestion.categories[0]!.items[0]!.id;

    expect(categoryFaqContentSchema.safeParse(duplicateCategory).success).toBe(false);
    expect(categoryFaqContentSchema.safeParse(duplicateQuestion).success).toBe(false);
  });

  it("selects the dedicated dataset only for the Bending Machines default document", () => {
    const document = createDefaultCategoryPageDocument(bendingCategory, []);
    const faq = document.nodes.find((node) => node.id === "category-faq");

    expect(faq?.type).toBe("CATEGORY_FAQ");
    expect(faq?.content).toMatchObject({
      title: "Press Brake & Sheet Metal Folding Machine FAQs",
      defaultOpenItem: "bq01",
    });
  });

  it("replaces only the FAQ content while preserving node style, order and unrelated modules", () => {
    const source: PageDocument = {
      schemaVersion: 1,
      renderMode: "REPLACE_LEGACY",
      nodes: [
        { id: "hero", type: "CATEGORY_HERO", content: { title: "Keep me" }, style: { minHeight: 777 } },
        { id: "category-faq", type: "CATEGORY_FAQ", content: { title: "Legacy FAQ" }, style: { backgroundColor: "#abcdef", paddingY: 91 } },
        { id: "applications", type: "CATEGORY_APPLICATIONS", content: { title: "Keep this too" }, style: { paddingY: 83 } },
      ],
    };

    const once = applyBendingFaqToDocument(source);
    const twice = applyBendingFaqToDocument(once);

    expect(once.nodes.map((node) => node.id)).toEqual(["hero", "category-faq", "applications"]);
    expect(once.nodes[0]).toEqual(source.nodes[0]);
    expect(once.nodes[2]).toEqual(source.nodes[2]);
    expect(once.nodes[1]?.style).toEqual(source.nodes[1]?.style);
    expect(once.nodes[1]?.content).toMatchObject({
      title: "Press Brake & Sheet Metal Folding Machine FAQs",
      defaultOpenItem: "bq01",
    });
    expect(twice).toEqual(once);
  });
});
