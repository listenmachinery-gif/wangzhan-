import type { PageDocument } from "@/lib/page-builder/schema";

export const BENDING_PRODUCT_RANGE_ITEMS = [
  {
    model: "WE67K",
    name: "Electro-Hydraulic Servo CNC Press Brake",
    subtitle: "Precision Bending for Multi-Bend Parts",
    description: "This CNC press brake uses linear scales to track both ends of the ram and correct their movement during each stroke, helping manufacturers hold consistent bend angles across a production run.",
    highlights: [
      "Independent Y1 and Y2 ram control",
      "Programmable backgauge positions for each bend",
      "Optional crowning for angle consistency on long parts",
    ],
    detailsLabel: "View Servo CNC Press Brake",
  },
  {
    model: "WC67K",
    name: "Torsion Bar CNC Press Brake",
    subtitle: "Programmable Bending for Repeat Orders",
    description: "A mechanical torsion bar keeps both sides of the ram moving together while the CNC backgauge positions the sheet for each step, making this press brake well suited to repeat batches of brackets and channels.",
    highlights: [
      "CNC control of backgauge position and bending depth",
      "Multi-step programs for parts with several bends",
      "Simple mechanical linkage for routine maintenance",
    ],
    detailsLabel: "View Torsion Bar CNC Press Brake",
  },
  {
    model: "WC67Y",
    name: "NC Hydraulic Press Brake",
    subtitle: "Straightforward Setup for Everyday Bends",
    description: "Operators can set the backgauge position and ram stroke on this hydraulic press brake, then form a batch of standard parts to the same dimensions with less manual measuring.",
    highlights: [
      "E21 numerical control available",
      "Adjustable ram stroke for setting bend depth",
      "Choice of tonnage and working length",
    ],
    detailsLabel: "View NC Hydraulic Press Brake",
  },
  {
    model: "HWS",
    name: "Hydraulic Sheet Metal Folding Machine",
    subtitle: "Hydraulic Power for Long, Straight Folds",
    description: "Hydraulic clamping holds the panel steady while the folding beam forms the edge, giving this sheet metal folding machine the force and support needed for long panels and heavier sheet.",
    highlights: [
      "Hydraulic power for both clamping and folding",
      "Working lengths from 1,300 to 2,500 mm, depending on model",
      "Optional CNC control and servo backgauge",
    ],
    detailsLabel: "View Hydraulic Folding Machine",
  },
  {
    model: "DWS",
    name: "Electric Sheet Metal Folding Machine",
    subtitle: "Motorized Folding for Batch Production",
    description: "This electric folding machine uses motors to clamp the sheet and turn the folding beam, reducing the effort of making the same edge fold across a batch of trays, covers or panels.",
    highlights: [
      "Adjustable fold angle for different profiles",
      "Supported sheet handling for narrow folds and wrapped edges",
      "Four working widths from 1,300 to 2,500 mm",
    ],
    detailsLabel: "View Electric Folding Machine",
  },
  {
    model: "QWS",
    name: "Pneumatic Sheet Metal Folding Machine",
    subtitle: "Foot-Pedal Control for Light-Gauge Sheet",
    description: "This pneumatic folding machine uses a foot pedal to control clamping, folding and release, leaving the operator’s hands available to position thin panels between cycles.",
    highlights: [
      "Two cylinders clamp the sheet and two drive the folding beam",
      "Runs on workshop compressed air",
      "Working widths from 1,000 to 2,500 mm",
    ],
    detailsLabel: "View Pneumatic Folding Machine",
  },
  {
    model: "WS",
    name: "Manual Sheet Metal Folding Machine",
    subtitle: "Hand Folding for One-Off Parts and Short Runs",
    description: "This manual folding machine gives the operator direct control of each fold, making it a practical choice for forming a replacement cover, a custom trim piece or a short run of thin-sheet parts.",
    highlights: [
      "Handwheel and lever operation",
      "Operates without electricity or compressed air",
      "Compact footprint for workshop or on-site use",
    ],
    detailsLabel: "View Manual Folding Machine",
  },
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function applyBendingProductRangeContent(raw: unknown): unknown {
  if (!isRecord(raw) || !Array.isArray(raw.manualItems)) return raw;

  const currentItems = raw.manualItems.filter(isRecord);
  const manualItems = BENDING_PRODUCT_RANGE_ITEMS.map((definition, index) => {
    const current = currentItems.find((item) => item.name === definition.name) ?? currentItems[index] ?? {};
    return {
      ...current,
      model: definition.model,
      name: definition.name,
      subtitle: definition.subtitle,
      description: definition.description,
      highlights: [...definition.highlights],
      detailsLabel: definition.detailsLabel,
    };
  });

  return {
    ...raw,
    layout: "STACKED_GLASS",
    sourceMode: "MANUAL",
    manualItems,
  };
}

export function applyBendingProductRangeToDocument(document: PageDocument): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => node.type === "CATEGORY_PRODUCT_SERIES"
      ? { ...node, content: applyBendingProductRangeContent(node.content) as typeof node.content }
      : node),
  };
}
