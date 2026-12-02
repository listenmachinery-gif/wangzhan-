import { CATEGORY_PAGE_COMPONENT_TYPES } from "@/lib/category-page/schemas";
import { componentRegistry, type ComponentDefinition } from "@/lib/page-builder/registry";
import type { PageDocument, PageNode } from "@/lib/page-builder/schema";

const singleInstanceTypes = new Set(["CATEGORY_HERO", "CATEGORY_STICKY_NAV", "CATEGORY_SHEARING_SELECTOR"]);

function clone<T>(value: T): T {
  return structuredClone(value);
}

export function getCategoryModuleDefinitions(document: PageDocument) {
  const existingTypes = new Set(document.nodes.map((node) => node.type));
  return componentRegistry.filter((definition) =>
    CATEGORY_PAGE_COMPONENT_TYPES.includes(definition.type as (typeof CATEGORY_PAGE_COMPONENT_TYPES)[number])
      && !(singleInstanceTypes.has(definition.type) && existingTypes.has(definition.type)),
  );
}

function uniqueAnchor(base: string, document: PageDocument) {
  const anchors = new Set(document.nodes.flatMap((node) => {
    const content = node.content as Record<string, unknown>;
    return typeof content.anchorId === "string" ? [content.anchorId] : [];
  }));
  if (!anchors.has(base)) return base;
  let suffix = 2;
  while (anchors.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export function createCategoryBuilderNode(definition: ComponentDefinition, document: PageDocument): PageNode {
  const content = clone(definition.defaultContent);
  if (typeof content.anchorId === "string") content.anchorId = uniqueAnchor(content.anchorId, document);
  return {
    id: `${definition.type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: definition.type,
    placement: "REPLACE_LEGACY",
    content: content as PageNode["content"],
  };
}
