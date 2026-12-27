import { describe, expect, it } from "vitest";
import { findRangedFolderFit, rangedFolderComparisonValues } from "@/lib/product-detail/qws-specs";
import { wsModelNames, wsModels } from "@/lib/product-detail/ws-specs";

const base = {
  minimum_bending_angle: "55", weight: "400", processing_plate_thickness: "0.3-1.5 mm",
  maximum_processing_length: "1300", overall_dimensions: "1980 x 800 x 1320",
};

describe("WS model display", () => {
  it("normalizes the four known labels and leaves unrelated labels unchanged", () => {
    expect(wsModelNames("WS-1.5X1300B, WS-1.5 x 1500, WS-1.5×2000B, WS-1.5X2500, WS-1.5X3000B"))
      .toBe("WS-1.5X1300, WS-1.5X1500, WS-1.5X2000, WS-1.5X2500, WS-1.5X3000B");
  });

  it("keeps raw field order and screens by working length rather than dimensions", () => {
    const models = wsModels({ rows: [{ id: "legacy", cells: { ...base, model: "WS-1.5X1300B" } }] });
    expect(models[0].values).toEqual(["WS-1.5X1300", "55", "400", "0.3-1.5 mm", "1300", "1980 x 800 x 1320"]);
    expect(rangedFolderComparisonValues(models[0])).toEqual(["WS-1.5X1300", "0.3–1.5", "1,300", "55", "400", "1,980 × 800 × 1,320"]);
    expect(findRangedFolderFit(models, 0.29, 1300)).toBeNull();
    expect(findRangedFolderFit(models, 0.3, 1300)?.name).toBe("WS-1.5X1300");
    expect(findRangedFolderFit(models, 1.5, 1300.1)).toBeNull();
  });
});
