import { describe, expect, it } from "vitest";

import {
  matchShearingMachines,
  SHEARING_SELECTOR_DATA,
  validateShearingSelectorInput,
} from "@/lib/category-page/shearing-selector";

describe("shearing machine selector", () => {
  it("loads the complete supplied capacity dataset without changing its records", () => {
    expect(SHEARING_SELECTOR_DATA.materials).toHaveLength(6);
    expect(SHEARING_SELECTOR_DATA.machineTypes).toHaveLength(5);
    expect(SHEARING_SELECTOR_DATA.models).toHaveLength(78);
    expect(
      SHEARING_SELECTOR_DATA.models.flatMap((model) =>
        Object.values(model.materialCapacities),
      ),
    ).toHaveLength(468);
  });

  it("returns the mandated stainless-steel match in deterministic order", () => {
    const result = matchShearingMachines({
      materialId: "stainless-steel",
      requiredThicknessMm: 3,
      requiredCuttingLengthMm: 2500,
    });

    expect(result?.recommended).toMatchObject({
      modelCode: "QC12Y-6X2500",
      machineTypeId: "hydraulic-swing-beam",
      maxThicknessMm: 3,
      maxWidthMm: 2500,
    });
    expect(result?.alternative).toMatchObject({
      modelCode: "QC11K-6X2500",
      machineTypeId: "hydraulic-guillotine",
      maxThicknessMm: 3,
      maxWidthMm: 2500,
    });
    expect(result?.sameCuttingCapacity).toBe(true);
  });

  it("requires one model to satisfy both thickness and cutting length", () => {
    const result = matchShearingMachines({
      materialId: "stainless-steel",
      requiredThicknessMm: 60,
      requiredCuttingLengthMm: 6000,
    });

    expect(result).toBeNull();
  });

  it("validates material and numeric limits in English", () => {
    expect(validateShearingSelectorInput({
      materialId: "",
      thickness: "0",
      cuttingLength: "6001",
    })).toEqual({
      material: "Please select a material.",
      thickness: "Cutting thickness must be greater than 0 and no more than 60 mm.",
      cuttingLength: "Cutting length must be greater than 0 and no more than 6000 mm.",
    });

    expect(validateShearingSelectorInput({
      materialId: "stainless-steel",
      thickness: "3.5",
      cuttingLength: "2500",
    })).toEqual({});
  });
});
