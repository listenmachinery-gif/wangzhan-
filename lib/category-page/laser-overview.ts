import type { PageDocument } from "@/lib/page-builder/schema";

const LASER_OVERVIEW_EYEBROW = "FIBER LASER CUTTING MACHINE SERIES OVERVIEW";
const LEGACY_LASER_OVERVIEW_IMAGES = new Set([
  "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
  "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
]);

export const LASER_OVERVIEW_DIAGRAM_CONTENT = {
  image: "/_optimized/products/laser/overview/fiber-laser-cutting-principle.webp",
  imageAlt: "Fiber laser cutting principle showing the beam path, focusing lens, nozzle and workpiece",
  layout: "SHEARING_DIAGRAM" as const,
  diagramPosition: "CENTER" as const,
  diagramAspectRatio: "1447 / 1087",
  diagramAnnotations: [
    { id: "beam-bender", text: "Beam Bender\n(Mirror)", xPercent: 2.5, yPercent: 5.0, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "laser-focusing-head", text: "Laser Focusing\nHead", xPercent: 1.6, yPercent: 21.1, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "nozzle", text: "Nozzle", xPercent: 4.0, yPercent: 57.2, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "workpiece", text: "Workpiece", xPercent: 20.2, yPercent: 84.5, kind: "CALLOUT" as const, align: "CENTER" as const, size: "DEFAULT" as const },
    { id: "laser-generator", text: "Laser generator", xPercent: 84.1, yPercent: 13.9, kind: "CALLOUT" as const, align: "CENTER" as const, size: "DEFAULT" as const },
    { id: "focusing-lens", text: "Focusing Lens", xPercent: 63.1, yPercent: 31.1, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "laser-beam", text: "Laser beam", xPercent: 61.7, yPercent: 59.6, kind: "CALLOUT" as const, align: "LEFT" as const, size: "DEFAULT" as const },
    { id: "focal-length", text: "Focal length", xPercent: 91.1, yPercent: 53.3, kind: "CALLOUT" as const, align: "CENTER" as const, size: "DEFAULT" as const },
    { id: "laser-cutting-caption", text: "Laser Cutting", xPercent: 50.0, yPercent: 94.3, kind: "CAPTION" as const, align: "CENTER" as const, size: "DEFAULT" as const },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasNoAnnotations(value: unknown) {
  return value === undefined || (Array.isArray(value) && value.length === 0);
}

function isLegacyLaserOverview(content: Record<string, unknown>) {
  return content.eyebrow === LASER_OVERVIEW_EYEBROW
    && typeof content.image === "string"
    && LEGACY_LASER_OVERVIEW_IMAGES.has(content.image)
    && hasNoAnnotations(content.diagramAnnotations);
}

export function upgradeLaserOverviewContent(raw: unknown): unknown {
  if (!isRecord(raw) || !isLegacyLaserOverview(raw)) return raw;
  return { ...raw, ...LASER_OVERVIEW_DIAGRAM_CONTENT };
}

export function applyLaserOverviewDiagram(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  if (raw.image === LASER_OVERVIEW_DIAGRAM_CONTENT.image) return raw;
  if (!isLegacyLaserOverview(raw)) return raw;
  return { ...raw, ...LASER_OVERVIEW_DIAGRAM_CONTENT };
}

export function applyLaserOverviewDiagramToDocument(document: PageDocument): PageDocument {
  const overviewNodes = document.nodes.filter((node) => node.type === "CATEGORY_OVERVIEW");
  if (overviewNodes.length !== 1) throw new Error("Laser category overview module was not found or was duplicated.");

  return {
    ...document,
    nodes: document.nodes.map((node) => node.type === "CATEGORY_OVERVIEW"
      ? { ...node, content: applyLaserOverviewDiagram(node.content) as typeof node.content }
      : node),
  };
}
