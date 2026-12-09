import { categoryCoreComponentShowcaseContentSchema } from "@/lib/category-page/schemas";
import { pageDocumentSchema, pageNodeSchema, type PageDocument, type PageNode } from "@/lib/page-builder/schema";
import type { CategoryCoreComponentShowcaseContent } from "@/lib/category-page/types";

export const SHEARING_CORE_COMPONENTS_NODE_ID = "category-core-components";

const SHEARING_NAVIGATION_LABELS: Partial<Record<PageNode["type"], string>> = {
  CATEGORY_OVERVIEW: "Overview",
  CATEGORY_PRODUCT_SERIES: "Product Range",
  CATEGORY_COMPARISON: "Machine Comparison",
  CATEGORY_SHEARING_SELECTOR: "Smart Machine Selector",
  CATEGORY_CORE_COMPONENT_SHOWCASE: "Core Components",
  CATEGORY_FAQ: "FAQ",
  CATEGORY_APPLICATIONS: "Industry Applications",
};

export function createShearingCoreComponentsContent(): CategoryCoreComponentShowcaseContent {
  return categoryCoreComponentShowcaseContentSchema.parse({
    enabled: true,
    anchorId: "core-components",
    navigationLabel: "Core Components",
    showInNavigation: true,
    moduleNumber: "01",
    eyebrow: "CORE COMPONENTS",
    titleLineOne: "Precision",
    titleLineTwo: "Shearing Blades",
    subtitle: "Engineered for Precision. Built to Last.",
    description: "Crafted from premium high-alloy tool steel, ZYRON shearing blades undergo precision machining and fine grinding to achieve exceptional edge accuracy, superior wear resistance and extended service life. The four-edge design maximizes blade utilization while ensuring clean, consistent cutting performance.",
    image: "/_optimized/products/shearing/core-components/precision-shearing-blades.webp",
    imageAlt: "ZYRON precision shearing machine blades made from high-alloy tool steel with four cutting edges.",
    points: [
      { id: "high-alloy", title: "High-Alloy", description: "Premium Tool Steel" },
      { id: "precision-grinding", title: "±0.01 mm", description: "Precision Grinding" },
      { id: "wear-resistance", title: "High Wear", description: "Resistance" },
      { id: "four-edges", title: "4 Edges", description: "Extended Blade Life" },
    ],
    backgroundColor: "#F2F3F5",
    titleColor: "#22262B",
    accentColor: "#80C900",
  });
}

export function createShearingCoreComponentsNode(): PageNode {
  return pageNodeSchema.parse({
    id: SHEARING_CORE_COMPONENTS_NODE_ID,
    type: "CATEGORY_CORE_COMPONENT_SHOWCASE",
    content: createShearingCoreComponentsContent(),
    style: { backgroundColor: "#F2F3F5", paddingY: 0 },
  });
}

function normalizeShearingNavigation(node: PageNode): PageNode {
  if (!node.content || typeof node.content !== "object" || Array.isArray(node.content)) return node;
  const content = node.content as Record<string, unknown>;

  if (node.type === "CATEGORY_STICKY_NAV") {
    return { ...node, content: { ...content, stickyOffset: 72 } } as PageNode;
  }
  if (node.type === "CATEGORY_HERO") {
    return { ...node, content: { ...content, showInNavigation: false } } as PageNode;
  }
  const navigationLabel = SHEARING_NAVIGATION_LABELS[node.type];
  return navigationLabel
    ? { ...node, content: { ...content, navigationLabel } } as PageNode
    : node;
}

/** Adds the reusable showcase once, keeps administrator edits, and places it directly before FAQ. */
export function ensureShearingCoreComponentsModule(document: PageDocument): PageDocument {
  const existing = document.nodes.find((node) => node.type === "CATEGORY_CORE_COMPONENT_SHOWCASE");
  const coreComponents = existing ?? createShearingCoreComponentsNode();
  const remaining = document.nodes.filter((node) => node.type !== "CATEGORY_CORE_COMPONENT_SHOWCASE");
  const faqIndex = remaining.findIndex((node) => node.type === "CATEGORY_FAQ");
  const selectorIndex = remaining.findIndex((node) => node.type === "CATEGORY_SHEARING_SELECTOR");
  const insertionIndex = faqIndex >= 0 ? faqIndex : selectorIndex >= 0 ? selectorIndex + 1 : remaining.length;

  return pageDocumentSchema.parse({
    ...document,
    nodes: [
      ...remaining.slice(0, insertionIndex),
      coreComponents,
      ...remaining.slice(insertionIndex),
    ].map(normalizeShearingNavigation),
  });
}
