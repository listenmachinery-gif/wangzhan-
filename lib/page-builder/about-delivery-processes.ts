import type { PageDocument } from "@/lib/page-builder/schema";

export type AboutDeliveryProcess = {
  number: string;
  title: string;
  description: string;
  src: string;
  alt: string;
  href: string;
  focus: string;
};

export const ADDITIONAL_ABOUT_DELIVERY_PROCESSES: AboutDeliveryProcess[] = [
  {
    number: "04",
    title: "Final Inspection",
    description: "Verify the configured machine, accessories and documentation before packing.",
    src: "/_optimized/images/about/laser-cutting-workshop.webp",
    alt: "Laser cutting machinery prepared for final inspection in the workshop",
    href: "/contact",
    focus: "center",
  },
  {
    number: "05",
    title: "Export Packing",
    description: "Protect the machine and confirmed accessories for international transport.",
    src: "/_optimized/images/about/power-press-workshop.webp",
    alt: "Sheet metal machinery protected for international transport",
    href: "/contact",
    focus: "center",
  },
  {
    number: "06",
    title: "Shipping Coordination",
    description: "Coordinate shipment details and destination information for dispatch.",
    src: "/_optimized/images/about/zyron-factory-exterior.webp",
    alt: "ZYRON factory prepared to coordinate international machinery dispatch",
    href: "/contact",
    focus: "center",
  },
];

export function ensureSixAboutDeliveryProcesses(document: PageDocument): PageDocument {
  const nodeIndex = document.nodes.findIndex((node) => node.type === "ABOUT_GLOBAL_DELIVERY");
  if (nodeIndex < 0) return document;

  const node = document.nodes[nodeIndex];
  const content = node.content as Record<string, unknown>;
  const currentItems = Array.isArray(content.items)
    ? content.items as Array<Record<string, unknown>>
    : [];
  if (currentItems.length >= 6) return document;

  const existingNumbers = new Set(currentItems.map((item) => item.number).filter((number): number is string => typeof number === "string"));
  const missingDefaults = ADDITIONAL_ABOUT_DELIVERY_PROCESSES.filter((item) => !existingNumbers.has(item.number));
  const appended = missingDefaults.slice(0, 6 - currentItems.length);
  if (!appended.length) return document;

  return {
    ...document,
    nodes: document.nodes.map((candidate, index) => index === nodeIndex
      ? { ...candidate, content: { ...content, items: [...currentItems, ...appended] } }
      : candidate),
  } as PageDocument;
}
