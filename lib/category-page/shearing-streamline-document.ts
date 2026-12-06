import { pageDocumentSchema, type PageDocument } from "@/lib/page-builder/schema";

const REMOVED_SHEARING_MODULES = new Set([
  "CATEGORY_ADVANTAGES",
  "CATEGORY_SELECTION_GUIDE",
]);

export function removeShearingEngineeringAndSelectionGuide(document: PageDocument): PageDocument {
  return pageDocumentSchema.parse({
    ...document,
    nodes: document.nodes
      .filter((node) => !REMOVED_SHEARING_MODULES.has(node.type))
      .map((node) => node.type === "CATEGORY_HERO"
        ? {
            ...node,
            content: {
              ...(node.content as Record<string, unknown>),
              secondaryHref: "/contact?category=shearing-machines",
            },
          }
        : node),
  });
}
