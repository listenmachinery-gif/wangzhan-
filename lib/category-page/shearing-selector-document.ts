import {
  pageDocumentSchema,
  pageNodeSchema,
  type PageDocument,
  type PageNode,
} from "@/lib/page-builder/schema";
import { DEFAULT_SHEARING_SELECTOR_CONTENT } from "@/lib/category-page/shearing-selector";

export const SHEARING_SELECTOR_NODE_ID = "category-shearing-selector";

export function createShearingSelectorNode(): PageNode {
  return pageNodeSchema.parse({
    id: SHEARING_SELECTOR_NODE_ID,
    type: "CATEGORY_SHEARING_SELECTOR",
    content: structuredClone(DEFAULT_SHEARING_SELECTOR_CONTENT),
    style: {
      backgroundColor: "#EEF1F3",
      paddingY: 0,
    },
  });
}

/**
 * Adds the selector once and keeps it directly after Machine Comparison.
 * Existing selector content is preserved so future CMS edits are not reset.
 */
export function ensureShearingSelectorModule(document: PageDocument): PageDocument {
  const existing = document.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR");
  const selector = existing ?? createShearingSelectorNode();
  const remaining = document.nodes.filter((node) => node.type !== "CATEGORY_SHEARING_SELECTOR");
  const comparisonIndex = remaining.findIndex((node) => node.type === "CATEGORY_COMPARISON");
  const insertionIndex = comparisonIndex >= 0 ? comparisonIndex + 1 : remaining.length;
  const nodes = [
    ...remaining.slice(0, insertionIndex),
    selector,
    ...remaining.slice(insertionIndex),
  ];

  return pageDocumentSchema.parse({ ...document, nodes });
}
