import { describe, expect, it } from "vitest";

import suppliedSource from "@/data/laser-faq.json";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import {
  createLaserFaqContent,
  upgradeLaserFaqContent,
} from "@/lib/category-page/laser-faq-document";
import { categoryFaqContentSchema } from "@/lib/category-page/schemas";
import { parseCategoryFaqContent, toPublicCategoryFaqContent } from "@/lib/category-page/shearing-faq";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const laserCategory: CategoryPageCategory = {
  id: "category-laser",
  slug: "laser-cutting-machines",
  name: "Laser Cutting Machines",
  summary: "Fiber laser cutting equipment.",
  description: "Industrial sheet and tube laser cutting solutions.",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Laser Cutting",
};

function legacyLaserFaq() {
  return {
    enabled: true,
    anchorId: "faq",
    navigationLabel: "FAQ",
    showInNavigation: true,
    eyebrow: "KNOWLEDGE CENTER / FAQ",
    title: "Laser Cutting Machines FAQs",
    subtitle: "Engineering Knowledge. Informed Decisions.",
    description: "Common questions about selecting and applying laser cutting machines.",
    searchPlaceholder: "Search technical questions...",
    defaultOpenItem: "faq-1",
    expandLabel: "Expand All",
    collapseLabel: "Collapse All",
    noResultsLabel: "No matching questions found.",
    resultSingularLabel: "question",
    resultPluralLabel: "questions",
    categories: [{
      id: "general",
      order: 1,
      title: "General Questions",
      enabled: true,
      items: [
        {
          id: "faq-1",
          order: 1,
          question: "How is laser power selected?",
          answer: "Power should be assessed together with material, thickness, required edge quality, throughput and operating cost. Share the full production mix rather than only the thickest plate.",
          keywords: [], enabled: true, internalNote: "", relatedLabel: "", relatedHref: "",
        },
        {
          id: "faq-2",
          order: 2,
          question: "Do I need a single table or exchange table?",
          answer: "The decision depends on loading workflow, utilization target, floor space and automation plan. An exchange table can reduce waiting between jobs when the surrounding process supports it.",
          keywords: [], enabled: true, internalNote: "", relatedLabel: "", relatedHref: "",
        },
        {
          id: "faq-3",
          order: 3,
          question: "Can sheet and tube processing be combined?",
          answer: "Integrated platforms are available for suitable production needs. Confirm tube profiles, dimensions, lengths and sheet requirements so the practical configuration can be evaluated.",
          keywords: [], enabled: true, internalNote: "", relatedLabel: "", relatedHref: "",
        },
      ],
    }],
    cta: {
      heading: "Need a more specific answer?",
      description: "Discuss your production requirements with our engineering team.",
      primaryLabel: "Ask Our Engineers",
      primaryHref: "#get-a-quote",
      secondaryLabel: "Explore Products",
      secondaryHref: "#product-range",
    },
  };
}

describe("laser FAQ document", () => {
  it("contains the supplied six categories and all thirty complete answers", () => {
    const content = categoryFaqContentSchema.parse(createLaserFaqContent());
    const items = content.categories.flatMap((category) => category.items);

    expect(content).toMatchObject({
      eyebrow: "KNOWLEDGE CENTER / FAQ",
      title: "Fiber Laser Cutting Machine FAQs",
      subtitle: "Engineering Knowledge. Smarter Laser Cutting Decisions.",
      searchPlaceholder: "Search technical questions...",
      defaultOpenItem: "machine-fundamentals-01",
    });
    expect(content.categories.map((category) => category.title)).toEqual([
      "Machine Fundamentals",
      "Machine Selection",
      "Materials & Cutting Capacity",
      "Cutting Accuracy & Quality",
      "Laser Technology & Maintenance",
      "Purchasing & Production",
    ]);
    expect(content.categories).toHaveLength(6);
    expect(content.categories.every((category) => category.items.length === 5)).toBe(true);
    expect(items).toHaveLength(30);
    expect(new Set(content.categories.map((category) => category.id)).size).toBe(6);
    expect(new Set(items.map((item) => item.id)).size).toBe(30);
    expect(items[0]).toMatchObject({
      question: "What is a fiber laser cutting machine?",
      answer: expect.stringContaining("An assist gas removes molten material from the cutting zone"),
    });
    expect(items[29]).toMatchObject({
      question: "What information is required to select the right fiber laser cutting machine?",
      answer: expect.stringContaining("Providing representative CAD drawings and sample parts"),
    });
    expect(items.map(({ id, order, question, answer }) => ({ id, order, question, answer }))).toEqual(
      suppliedSource.categories.flatMap((category) => category.questions),
    );
    expect(JSON.stringify(toPublicCategoryFaqContent(content))).not.toContain("internalNote");
  });

  it("selects the dedicated dataset for new laser category documents", () => {
    const document = createDefaultCategoryPageDocument(laserCategory, []);
    const faq = document.nodes.find((node) => node.id === "category-faq");

    expect(faq?.type).toBe("CATEGORY_FAQ");
    expect(faq?.content).toMatchObject({
      title: "Fiber Laser Cutting Machine FAQs",
      defaultOpenItem: "machine-fundamentals-01",
      categories: expect.arrayContaining([
        expect.objectContaining({ id: "machine-fundamentals" }),
        expect.objectContaining({ id: "purchasing-production" }),
      ]),
    });
  });

  it("upgrades only the exact legacy laser default and is idempotent", () => {
    const legacy = legacyLaserFaq();
    const once = upgradeLaserFaqContent(legacy);
    const twice = upgradeLaserFaqContent(once);

    expect(once).toMatchObject({
      title: "Fiber Laser Cutting Machine FAQs",
      defaultOpenItem: "machine-fundamentals-01",
    });
    expect(categoryFaqContentSchema.parse(once).categories).toHaveLength(6);
    expect(twice).toEqual(once);
    expect(parseCategoryFaqContent(legacy)).toMatchObject({
      success: true,
      data: expect.objectContaining({ title: "Fiber Laser Cutting Machine FAQs" }),
    });
  });

  it("upgrades the exact legacy title generated from the production category name", () => {
    const productionLegacy = legacyLaserFaq();
    productionLegacy.title = "Fiber Laser Cutting Machine Series FAQs";
    productionLegacy.description = "Common questions about selecting and applying fiber laser cutting machine series.";

    const upgraded = upgradeLaserFaqContent(productionLegacy);

    expect(upgraded).toMatchObject({
      title: "Fiber Laser Cutting Machine FAQs",
      defaultOpenItem: "machine-fundamentals-01",
    });
    expect(categoryFaqContentSchema.parse(upgraded).categories).toHaveLength(6);
  });

  it("preserves administrator-edited FAQ content instead of reseeding it", () => {
    const edited = legacyLaserFaq();
    edited.title = "Administrator Laser Knowledge";
    edited.categories[0]!.items[0]!.answer = "Administrator-authored answer.";

    expect(upgradeLaserFaqContent(edited)).toBe(edited);
    expect(parseCategoryFaqContent(edited)).toMatchObject({
      success: true,
      data: expect.objectContaining({ title: "Administrator Laser Knowledge" }),
    });
  });
});
