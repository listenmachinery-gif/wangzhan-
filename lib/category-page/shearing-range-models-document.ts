import { pageDocumentSchema, type PageDocument } from "@/lib/page-builder/schema";

const MODELS_BY_PRODUCT_SLUG: Record<string, string> = {
  "hydraulic-guillotine-shear": "QC11K",
  "hydraulic-swing-beam-shear": "QC12Y",
  "energy-saving-electric-shearing-machine": "Q11G",
  "compact-electric-shearing-machine": "Q11G",
  "foot-shear": "Q11",
};

function productSlug(href: unknown) {
  if (typeof href !== "string" || !href.startsWith("/products/")) return "";
  return href.slice("/products/".length).split(/[?#]/)[0];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Applies the requested model labels and points the comparison CTA at the next module. */
export function ensureShearingRangeModelsAndSelectorLink(document: PageDocument): PageDocument {
  const nodes = document.nodes.map((node) => {
    if (!isRecord(node.content)) return node;
    const content = node.content;
    if (node.type === "CATEGORY_PRODUCT_SERIES" && content.anchorId === "product-range") {
      const manualItems = Array.isArray(content.manualItems)
        ? content.manualItems.map((item: unknown) => {
          if (!item || typeof item !== "object" || Array.isArray(item)) return item;
          const record = item as Record<string, unknown>;
          const model = MODELS_BY_PRODUCT_SLUG[productSlug(record.href)];
          return model ? { ...record, model } : record;
        })
        : content.manualItems;
      return { ...node, content: { ...content, manualItems } };
    }
    if (node.type === "CATEGORY_COMPARISON" && content.anchorId === "machine-comparison") {
      return { ...node, content: { ...content, ctaHref: "#machine-selector" } };
    }
    return node;
  });

  return pageDocumentSchema.parse({ ...document, nodes });
}
