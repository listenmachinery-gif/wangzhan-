import source from "@/data/shearing-faq.json";
import { categoryFaqContentSchema } from "@/lib/category-page/schemas";
import { pageDocumentSchema, pageNodeSchema, type PageDocument, type PageNode } from "@/lib/page-builder/schema";
import type { CategoryFaqContent } from "@/lib/category-page/types";

export const SHEARING_FAQ_NODE_ID = "category-faq";

export function createShearingFaqContent(): CategoryFaqContent {
  return categoryFaqContentSchema.parse({
    enabled: source.enabled,
    anchorId: "faq",
    navigationLabel: "FAQ",
    showInNavigation: true,
    eyebrow: source.eyebrow,
    title: source.heading,
    subtitle: source.subheading,
    description: source.description,
    searchPlaceholder: source.searchPlaceholder,
    defaultOpenItem: source.defaultOpenItem,
    expandLabel: "Expand All",
    collapseLabel: "Collapse All",
    noResultsLabel: "No matching questions found.",
    resultSingularLabel: "question",
    resultPluralLabel: "questions",
    categories: [...source.categories]
      .sort((a, b) => a.order - b.order)
      .map((category) => ({
        id: category.id,
        order: category.order,
        title: category.title,
        enabled: true,
        items: [...category.items]
          .sort((a, b) => a.order - b.order)
          .map((item) => ({
            id: item.id,
            order: item.order,
            question: item.question,
            answer: item.answer,
            keywords: [],
            enabled: true,
            internalNote: "internalNote" in item ? item.internalNote : "",
            relatedLabel: "",
            relatedHref: "",
          })),
      })),
    cta: {
      heading: source.cta.heading,
      description: source.cta.description,
      primaryLabel: source.cta.primaryLabel,
      primaryHref: "/contact?category=shearing-machines",
      secondaryLabel: source.cta.secondaryLabel,
      secondaryHref: "#machine-selector",
    },
  });
}

export function createShearingFaqNode(): PageNode {
  return pageNodeSchema.parse({
    id: SHEARING_FAQ_NODE_ID,
    type: "CATEGORY_FAQ",
    content: createShearingFaqContent(),
    style: { backgroundColor: "#F5F6F7", paddingY: 108 },
  });
}

/** Adds the FAQ once and keeps it directly after the Smart Machine Selector. */
export function ensureShearingFaqModule(document: PageDocument): PageDocument {
  const existing = document.nodes.find((node) => node.type === "CATEGORY_FAQ");
  const faq = existing ?? createShearingFaqNode();
  const remaining = document.nodes.filter((node) => node.type !== "CATEGORY_FAQ");
  const selectorIndex = remaining.findIndex((node) => node.type === "CATEGORY_SHEARING_SELECTOR");
  const insertionIndex = selectorIndex >= 0 ? selectorIndex + 1 : remaining.length;
  return pageDocumentSchema.parse({
    ...document,
    nodes: [
      ...remaining.slice(0, insertionIndex),
      faq,
      ...remaining.slice(insertionIndex),
    ],
  });
}
