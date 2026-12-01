import type { PageComponentType, PageDocument, PageNode } from "@/lib/page-builder/schema";

export const PRODUCTS_PAGE_MODULE_TYPES = [
  "PRODUCT_EXPLORER",
  "PRODUCT_SEARCH",
  "PRODUCT_SELECTION_CENTER",
  "FEATURED_MACHINES",
  "PRODUCT_APPLICATIONS",
  "PRODUCT_PRODUCTION_SOLUTIONS",
  "PRODUCT_ENGINEERING_SUPPORT",
  "PRODUCT_INQUIRY",
] as const satisfies readonly PageComponentType[];

const productsPageModuleTypes = new Set<PageComponentType>(PRODUCTS_PAGE_MODULE_TYPES);

export function isProductsPageModuleType(type: PageComponentType) {
  return productsPageModuleTypes.has(type);
}

export function sanitizeProductsPageDocument(document: PageDocument): PageDocument {
  const firstNodeByType = new Map<PageComponentType, PageNode>();
  for (const node of document.nodes) {
    if (isProductsPageModuleType(node.type) && !firstNodeByType.has(node.type)) {
      firstNodeByType.set(node.type, node);
    }
  }

  return {
    ...document,
    renderMode: "REPLACE_LEGACY",
    nodes: PRODUCTS_PAGE_MODULE_TYPES
      .map((type) => firstNodeByType.get(type))
      .filter((node): node is PageNode => Boolean(node))
      .map((node) => ({ ...node, placement: "REPLACE_LEGACY" })),
  };
}
