import { DEFAULT_SHEARING_SELECTOR_CONTENT } from "@/lib/category-page/shearing-selector";
import type { CategoryShearingSelectorContent } from "@/lib/category-page/types";
import type { PageDocument } from "@/lib/page-builder/schema";

export const BENDING_TONNAGE_CALCULATOR_CONTENT: CategoryShearingSelectorContent = {
  ...DEFAULT_SHEARING_SELECTOR_CONTENT,
  layout: "PRESS_BRAKE_TONNAGE_CALCULATOR",
  anchorId: "machine-selector",
  navigationLabel: "Bending Force Calculator",
  eyebrow: "PRESS BRAKE ENGINEERING TOOL",
  title: "Press Brake Bending Force Calculator",
  description: "Estimate the required tonnage for precision air bending based on material strength, sheet thickness, bend length, and V-die opening.",
  formTitle: "AIR BENDING PARAMETERS",
  formDescription: "Enter positive metric values and calculate the preliminary air-bending force.",
  materialLabel: "Material",
  materialPlaceholder: "Select material",
  thicknessLabel: "Sheet Thickness S (mm)",
  thicknessPlaceholder: "Enter sheet thickness",
  lengthLabel: "Bend Length L (mm)",
  lengthPlaceholder: "Enter bend length",
  submitLabel: "Calculate Bending Force",
  resetLabel: "Reset",
  quoteHref: "#get-a-quote",
  noMatchCtaHref: "#get-a-quote",
  calculator: {
    tensileStrengthLabel: "Tensile Strength (MPa)",
    dieOpeningLabel: "V-Die Opening V (mm)",
    requiredForceLabel: "Required Bending Force",
    calculateLabel: "Calculate Bending Force",
    staleResultLabel: "Inputs changed. Calculate again to refresh the result.",
    resultDisclaimer: "Air bending estimate only. Actual requirements depend on material properties, tooling geometry, and machine conditions. Verify press brake and tooling capacity before production.",
  },
};

export function applyBendingTonnageCalculatorContent(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  return { ...(raw as Record<string, unknown>), ...BENDING_TONNAGE_CALCULATOR_CONTENT };
}

export function applyBendingTonnageCalculatorToDocument(document: PageDocument): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => node.type === "CATEGORY_SHEARING_SELECTOR"
      ? { ...node, content: applyBendingTonnageCalculatorContent(node.content) as typeof node.content }
      : node),
  };
}
