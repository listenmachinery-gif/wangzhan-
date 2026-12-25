import type { PageDocument } from "@/lib/page-builder/schema";

export const BENDING_COMPARISON_TABLES = [
  {
    id: "hydraulic-press-brakes",
    title: "Hydraulic Press Brakes · Compare Ram Control, Positioning and Capacity",
    comparison: {
      headers: [
        "Selection criterion",
        "Electro-Hydraulic Servo CNC Press Brake",
        "Torsion Bar CNC Press Brake",
        "NC Hydraulic Press Brake",
      ],
      rows: [
        [
          "Best production fit",
          "Multi-bend parts with tight dimensional requirements and consistent angles across a batch",
          "Repeat orders of brackets, channels and profiles with several programmed bends",
          "Standard parts with recurring bend dimensions and straightforward setups",
        ],
        [
          "Ram synchronization",
          "Linear scales measure both ends of the ram. Independent Y1/Y2 control corrects differences during the stroke.",
          "A mechanical torsion bar links both sides of the ram to keep them moving together.",
          "Typically uses mechanical synchronization with an NC ram-stroke setting.",
        ],
        [
          "Backgauge and programming",
          "Programmable backgauge positions for each bend. Optional multi-axis gauging supports more complex part shapes.",
          "CNC control sets backgauge position and ram depth for each step in a bend sequence.",
          "The operator enters backgauge and stroke settings. An E21 controller is available for basic positioning and repeat jobs.",
        ],
        [
          "How bend consistency is achieved",
          "Closed-loop feedback controls ram position. Optional crowning compensates for deflection on long bends.",
          "The torsion bar maintains ram alignment while the CNC repeats the programmed depth and gauge position.",
          "Repeatable gauge and stroke settings help reproduce established bends with less manual measuring.",
        ],
        ["Nominal bending force¹", "500–3,200 kN", "400–6,000 kN", "400–6,000 kN"],
        ["Listed working lengths¹", "1,600–6,000 mm", "1600–6,000 mm", "1600–6,000 mm"],
      ],
    },
  },
  {
    id: "sheet-metal-folding-machines",
    title: "Sheet Metal Folding Machines · Compare Drive, Sheet Capacity and Working Length",
    comparison: {
      headers: [
        "Selection criterion",
        "Hydraulic Sheet Metal Folding Machine",
        "Electric Sheet Metal Folding Machine",
        "Pneumatic Sheet Metal Folding Machine",
        "Manual Sheet Metal Folding Machine",
      ],
      rows: [
        [
          "Best production fit",
          "Long panel edges and jobs requiring greater clamping and folding force",
          "Repeat batches of trays, covers and panels with narrow or wrapped edges",
          "Repeated light-gauge folds in workshops with a compressed-air supply",
          "One-off parts, custom trim, repairs and short runs",
        ],
        [
          "Clamping and folding",
          "Hydraulics clamp the sheet and drive the folding beam.",
          "Electric motors drive both the clamping beam and the folding beam.",
          "Two air cylinders clamp the sheet and two drive the folding beam.",
          "A handwheel and lever operate the mechanism. The operator controls each fold.",
        ],
        [
          "Operator control",
          "Powered clamping holds the panel through the fold. CNC control and a servo backgauge are available as options.",
          "The operator sets the fold angle. The motor drives the beam through repeated cycles.",
          "A foot pedal controls clamping, folding and release.",
          "The operator positions, clamps and folds each sheet by hand.",
        ],
        [
          "Listed working lengths",
          "1,300 / 1,600 / 2,000 / 2,500 mm",
          "1,300 / 1,500 / 2,000 / 2,500 mm",
          "1,000 / 1,300 / 1,500 / 2,000 / 2,500 mm",
          "1,300 / 1,500 / 2,000 / 2,500 mm",
        ],
        ["Published sheet rating at 2,500 mm", "0.1-4mm", "0.1-1.5 mm", "0.1-1.5 mm", "0.1-1.5 mm"],
        ["Corresponding 2,500 mm model", "HWS-4 × 2500", "DWS-1.5 × 2500", "QWS-1.5 × 2500", "WS-1.5X2500B"],
      ],
    },
  },
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function applyBendingComparisonContent(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  return {
    ...raw,
    layout: "SHEARING_MATRIX",
    comparison: BENDING_COMPARISON_TABLES[0].comparison,
    comparisonTables: BENDING_COMPARISON_TABLES,
  };
}

export function applyBendingComparisonToDocument(document: PageDocument): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => node.type === "CATEGORY_COMPARISON"
      ? { ...node, content: applyBendingComparisonContent(node.content) as typeof node.content }
      : node),
  };
}
