import type { PageDocument } from "@/lib/page-builder/schema";

export const BENDING_OVERVIEW_DIAGRAM_CONTENT = {
  image: "/_optimized/products/bending/overview/press-brake-vs-sheet-metal-folding-machine.webp",
  imageAlt: "Press brake bending and sheet metal folding principles",
  layout: "SHEARING_DIAGRAM" as const,
  diagramPosition: "CENTER" as const,
  diagramAnnotations: [
    { id: "press-brake-punch", text: "Punch", xPercent: 30.4, yPercent: 32.5, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "press-brake-plate", text: "Plate", xPercent: 5.8, yPercent: 47.0, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "press-brake-v-die", text: "V-Die", xPercent: 35.0, yPercent: 61.6, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "press-brake-caption", text: "Press Brake", xPercent: 25.4, yPercent: 86.3, kind: "CAPTION" as const, align: "CENTER" as const, size: "COMPACT" as const },
    { id: "folding-upper-tool", text: "Upper Tool", xPercent: 63.4, yPercent: 14.5, kind: "CALLOUT" as const, align: "CENTER" as const, size: "DEFAULT" as const },
    { id: "folding-plate", text: "Plate", xPercent: 54.8, yPercent: 35.9, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "folding-direction", text: "Folding\nDirection", xPercent: 84.6, yPercent: 29.8, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "folding-beam", text: "Folding Beam", xPercent: 73.4, yPercent: 67.7, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "folding-caption", text: "Sheet Metal Folding Machine", xPercent: 75.0, yPercent: 86.3, kind: "CAPTION" as const, align: "CENTER" as const, size: "COMPACT" as const },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function applyBendingOverviewDiagram(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  return { ...raw, ...BENDING_OVERVIEW_DIAGRAM_CONTENT };
}

export function applyBendingOverviewDiagramToDocument(document: PageDocument): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => node.type === "CATEGORY_OVERVIEW"
      ? { ...node, content: applyBendingOverviewDiagram(node.content) as typeof node.content }
      : node),
  };
}
