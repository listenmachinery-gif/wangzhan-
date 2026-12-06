const LEGACY_TITLE = "Find the Right Shearing Technology for Your Production.";
const LEGACY_DISCLAIMER = "This table compares product positioning, not standardized performance specifications. Actual cutting capacity must be confirmed according to the specific machine model, material strength, thickness and cutting length.";

export const SHEARING_COMPARISON_DESIGN_CONTENT = {
  layout: "SHEARING_MATRIX" as const,
  comparison: {
    headers: [
      "COMPARISON ITEM",
      "Foot Shearing Machine",
      "Small Electric Shearing Machine",
      "Energy-Saving Electric Shearing Machine",
      "Hydraulic Swing Beam Shearing Machine",
      "Hydraulic Guillotine Shearing Machine",
    ],
    rows: [
      ["Drive System", "Manual", "Motor Driven", "Efficient Motor Drive", "Hydraulic", "Hydraulic"],
      ["Typical Capacity", "Thin Sheet / Short Length", "Light-Duty Sheet Metal", "Medium Sheet Metal", "Medium to Thick Plates", "Heavy-Duty Plates"],
      ["Cutting Precision", "Basic", "Good", "Good to High", "Stable", "High"],
      ["Production Volume", "Low", "Low to Medium", "Medium", "Medium to High", "High"],
      ["Best For", "Simple Manual Cutting", "Small Workshops", "Efficient Daily Production", "General Industrial Use", "High-Accuracy Heavy Work"],
      ["Key Advantage", "Compact & Economical", "Easy Operation", "Lower Energy Consumption", "Reliable & Versatile", "Powerful & Precise"],
    ],
  },
  disclaimer: "Selection depends on material thickness, cutting length, accuracy and production demand.",
  secondaryDisclaimer: "",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExactLegacyShearingComparison(content: Record<string, unknown>) {
  const comparison = content.comparison;
  if (!isRecord(comparison)) return false;
  const headers = comparison.headers;
  const rows = comparison.rows;
  return content.anchorId === "machine-comparison"
    && content.title === LEGACY_TITLE
    && content.disclaimer === LEGACY_DISCLAIMER
    && content.layout === undefined
    && Array.isArray(headers)
    && headers[0] === "Comparison"
    && Array.isArray(rows)
    && rows.length === 5
    && Array.isArray(rows[0])
    && rows[0][0] === "Drive Type";
}

export function upgradeShearingComparisonContent(raw: unknown): unknown {
  if (!isRecord(raw) || !isExactLegacyShearingComparison(raw)) return raw;
  return { ...raw, ...SHEARING_COMPARISON_DESIGN_CONTENT };
}
