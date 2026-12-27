import { describe, expect, it } from "vitest";
import { specificationCsv } from "@/lib/product-detail/qc11k";
import { findRangedFolderFit, rangedFolderComparisonValues, qwsModels, rangedFolderOverallLength } from "@/lib/product-detail/qws-specs";

const models = qwsModels({
  rows: [
    { id: "1300", cells: { model: "QWS-1.5 x 1300", minimum_bending_angle: "60 deg", bending_thickness: "0.3-1.5 mm", bending_width: "1300 mm", weight: "420 kg", overall_dimensions: "1980 x 800 x 1350mm" } },
    { id: "1000", cells: { model: "QWS-1.5 x 1000", minimum_bending_angle: "60 deg", bending_thickness: "0.3-1.5 mm", bending_width: "1000 mm", weight: "380 kg", overall_dimensions: "1650 x 680 x 1350mm" } },
  ],
});

describe("QWS selection and specifications", () => {
  it.each([
    [0.29, 900, null],
    [0.3, 1000, "QWS-1.5 x 1000"],
    [0.3, 1000.1, "QWS-1.5 x 1300"],
    [1.5, 1300, "QWS-1.5 x 1300"],
    [1.5, 1300.1, null],
    [1.51, 900, null],
  ])("checks thickness %f and length %f at full precision", (thickness, length, expected) => {
    expect(findRangedFolderFit(models, thickness, length)?.name ?? null).toBe(expected);
  });

  it("displays the 680 mm cabinet dimension and preserves every original CSV value", () => {
    expect(rangedFolderComparisonValues(models[0])).toEqual(["QWS-1.5 x 1000", "0.3–1.5", "1,000", "60", "380", "1,650 × 680 × 1,350"]);
    expect(rangedFolderOverallLength(models[0])).toBe("1,650 mm");
    expect(specificationCsv([], [models[0].values])).toContain('"QWS-1.5 x 1000","60 deg","0.3-1.5 mm","1000 mm","380 kg","1650 x 680 x 1350mm"');
  });
});
