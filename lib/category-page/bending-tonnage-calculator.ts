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
    copyResultsLabel: "Copy Results",
    copyLinkLabel: "Copy Link",
    printLabel: "Print Results",
    copiedLabel: "Copied",
    materialSourceNote: "Material strengths are editable reference defaults within commonly published grade ranges. Confirm the exact UTS on the material certificate.",
    methodDisclaimer: "Bottoming and coining use simplified force factors of 3× and 6×. Actual force depends on the material, tooling, bend angle and process. Natural air-bend radius is not stated as the finished radius for these methods.",
    selectionDisclaimer: "The safety margin supports preliminary selection only. Confirm machine rated tonnage, local load limits, working length and tooling capacity before production.",
    recommendationTitle: "Find Your Recommended Press Brake",
    recommendationDescription: "Verified model-capacity data is required for an automatic match. Contact ZYRON for a machine recommendation based on this calculation.",
    recommendationButtonLabel: "Request a Recommendation",
    recommendationHref: "#get-a-quote",
    safetyMarginDefault: 25,
    safetyMarginMin: 0,
    safetyMarginMax: 30,
    sections: [
      {
        id: "calculate-tonnage",
        title: "How to Calculate Press Brake Tonnage",
        description: "For air bending, the calculator uses F = 1.42 × UTS × t² × L / (1000 × V), where force is in kN, UTS is in MPa, and thickness, bend length and V-die opening are in millimetres. Bottoming and coining apply simplified engineering factors to the air-bending force.",
      },
      {
        id: "use-calculator",
        title: "How to Use the Calculator",
        description: "Select a material, confirm or edit its tensile strength, enter sheet thickness and bend length, choose a recommended or custom V-die opening, then select the bending method. Adjust the safety margin to review a preliminary minimum machine capacity.",
      },
      {
        id: "v-die-opening",
        title: "Understanding V-Die Opening",
        description: "A wider V-die reduces required force but increases the natural air-bend radius and minimum flange. Minimum, Optimal and Maximum values come from the maintained thickness table; Custom keeps the actual die opening entered by the user.",
      },
      {
        id: "different-materials",
        title: "Bending Force for Different Materials",
        description: "Required force changes directly with ultimate tensile strength. Stainless and high-strength steels generally require more force than mild steel, while many aluminium grades require less. Use a verified mill-certificate value for final engineering review.",
      },
    ],
    faqs: [
      { id: "formula", question: "How is press brake tonnage calculated?", answer: "For air bending, force is calculated from material tensile strength, sheet thickness squared, bend length and V-die opening. The result is converted from kN to metric and US tons without rounding intermediate values." },
      { id: "three-millimetre", question: "How much force is needed for 3 mm mild steel?", answer: "At 450 MPa UTS, a 1,000 mm bend on a 24 mm V-die requires about 239.625 kN, 24.43 metric tons or 26.93 US tons before adding a selection margin." },
      { id: "die-effect", question: "Why does V-die opening change the force?", answer: "The die opening acts as the bending lever arm. A wider opening reduces force but increases the natural air-bend radius and minimum flange; a narrower opening increases force and may increase marking or cracking risk." },
      { id: "methods", question: "What changes between air bending, bottoming and coining?", answer: "Air bending requires the least force. This calculator uses simplified factors of 3× for bottoming and 6× for coining; actual values depend on the tooling, material and process." },
      { id: "margin", question: "What safety margin should be used?", answer: "The default is 25%, adjustable from 0% to 30%. It is a preliminary selection allowance and does not replace checks for rated tonnage, local loading or tooling capacity." },
    ],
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
