import { DEFAULT_SHEARING_SELECTOR_CONTENT } from "@/lib/category-page/shearing-selector";
import type { CategoryShearingSelectorContent } from "@/lib/category-page/types";
import type { PageDocument } from "@/lib/page-builder/schema";

export const BENDING_TONNAGE_CALCULATOR_CONTENT: CategoryShearingSelectorContent = {
  ...DEFAULT_SHEARING_SELECTOR_CONTENT,
  layout: "PRESS_BRAKE_TONNAGE_CALCULATOR",
  anchorId: "machine-selector",
  navigationLabel: "Tonnage Calculator",
  eyebrow: "PRESS BRAKE ENGINEERING TOOL",
  title: "Press Brake Tonnage Calculator",
  description: "Calculate the required bending force based on material strength, sheet thickness, bend length, and V-die opening.",
  formTitle: "BENDING PARAMETERS",
  formDescription: "Enter the actual material and bending requirements. Results update as the values change.",
  materialLabel: "Material",
  materialPlaceholder: "Select material",
  thicknessLabel: "Sheet Thickness",
  thicknessPlaceholder: "Enter sheet thickness",
  lengthLabel: "Bend Length",
  lengthPlaceholder: "Enter bend length",
  submitLabel: "CALCULATE",
  resetLabel: "RESET",
  quoteHref: "#get-a-quote",
  noMatchCtaHref: "#get-a-quote",
  calculator: {
    inputTitle: "Bending Parameters",
    inputDescription: "Use the material certificate value when available. All calculations are engineering estimates for preliminary machine selection.",
    resultsTitle: "Calculation Results",
    liveLabel: "LIVE",
    tensileStrengthLabel: "Tensile Strength (UTS)",
    dieModeLabel: "Die Opening",
    dieOpeningLabel: "V-Die Opening (V)",
    bendingMethodLabel: "Bending Method",
    unitSystemLabel: "Unit System",
    safetyMarginLabel: "Safety Margin",
    requiredForceLabel: "Required Bending Force",
    forcePerLengthLabel: "Force Per Length",
    dieRatioLabel: "V / Thickness Ratio",
    radiusLabel: "Estimated Inside Radius",
    flangeLabel: "Estimated Minimum Flange",
    capacityLabel: "Recommended Minimum Capacity",
    calculateLabel: "Calculate",
    materialSourceNote: "Material strengths are editable reference defaults within commonly published grade ranges. Confirm the exact UTS on the material certificate.",
    selectionDisclaimer: "The safety margin supports preliminary selection only. Confirm machine rated tonnage, local load limits, working length and tooling capacity before production.",
    recommendationTitle: "Find Your Recommended Press Brake",
    recommendationDescription: "Verified model-capacity data is required for an automatic match. Contact ZYRON for a machine recommendation based on this calculation.",
    recommendationButtonLabel: "Request a Recommendation",
    recommendationHref: "#get-a-quote",
    safetyMarginDefault: 25,
    safetyMarginMin: 0,
    safetyMarginMax: 30,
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
