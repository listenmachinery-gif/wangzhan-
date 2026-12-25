import { expect, it } from "vitest";
import { quoteRequirement } from "@/lib/product-detail/qc11k";
import { qc12yCsv, qc12yFaq, qc12yModels, qc12yValues } from "@/lib/product-detail/qc12y";

const sizes = [
  ["6", "3200", "1 deg30 min", "20-600", "12", "7.5", "3840 x 1610 x 1620"],
  ["8", "3200", "1 deg30 min", "20-600", "8", "11", "3860 x 1700 x 1700"],
  ["16", "8000", "2 deg30 min", "20-1000", "5", "22", "9000 x 3500 x 3500"],
];

const models = qc12yModels({
  eyebrow: "Specifications", title: "Specifications", description: "", note: "", columns: [],
  rows: sizes.map(([cuttingthickness, cuttingwidth, cuttingangle, backgaugetravel, cuttingtimes, main_motorpower, overall_dimensionsl_x_w_x_h], i) => ({
    id: String(i), cells: { cuttingthickness, cuttingwidth, cuttingangle, backgaugetravel, cuttingtimes, main_motorpower, overall_dimensionsl_x_w_x_h, materialstrength: "<=450" },
  })),
});

it("reads the swing-beam units and dimensions without copying the unverified strength column", () => {
  expect(qc12yValues(models[0], false)).toEqual(["6 × 3200", "6", "3200", "1°30′", "20–600", "12", "7.5", "3840 × 1610 × 1620", ""]);
  expect(qc12yFaq(models)[1].description).toContain("8 strokes/min");
  expect(qc12yCsv(models)).not.toContain("450");
});

it("marks long cuts in the comparison, CSV and inquiry without altering the requirement", () => {
  expect(qc12yValues(models[2]).at(-1)).toBe("Engineering review");
  expect(qc12yCsv(models)).toContain('"Engineering review"');
  expect(quoteRequirement("My original note.", "16 × 8000", ["Delem DAC-310T"], undefined, "QC12Y", true))
    .toBe("Model for review: QC12Y 16 × 8000 mm\nEngineering review required for cutting lengths over 6,000 mm.\nOptions for compatibility review: Delem DAC-310T\n\nMy original note.");
});
