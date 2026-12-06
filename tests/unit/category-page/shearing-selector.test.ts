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
    expect(SHEARING_SELECTOR_DATA.models).toHaveLength(80);
    expect(
      SHEARING_SELECTOR_DATA.models.flatMap((model) =>
        Object.values(model.materialCapacities),
      ),
    ).toHaveLength(480);
  });

  it("adds only the two supplied Q11G-2 energy-saving models with six material capacities each", () => {
    const models = SHEARING_SELECTOR_DATA.models.filter((model) =>
      ["Q11G-2X2000", "Q11G-2X2500"].includes(model.modelCode),
    );

    expect(models).toEqual([
      expect.objectContaining({
        modelCode: "Q11G-2X2000",
        machineTypeId: "energy-saving-electric",
        nominalThicknessMm: 2,
        maxCuttingWidthMm: 2000,
        materialCapacities: {
          "mild-steel": expect.objectContaining({ maxThicknessMm: 2, maxWidthMm: 2000 }),
          "galvanized-steel": expect.objectContaining({ maxThicknessMm: 2, maxWidthMm: 2000 }),
          "color-coated-steel": expect.objectContaining({ maxThicknessMm: 2, maxWidthMm: 2000 }),
          "stainless-steel": expect.objectContaining({ maxThicknessMm: 1, maxWidthMm: 2000 }),
          aluminum: expect.objectContaining({ maxThicknessMm: 3, maxWidthMm: 2000 }),
          copper: expect.objectContaining({ maxThicknessMm: 3, maxWidthMm: 2000 }),
        },
      }),
      expect.objectContaining({
        modelCode: "Q11G-2X2500",
        machineTypeId: "energy-saving-electric",
        nominalThicknessMm: 2,
        maxCuttingWidthMm: 2500,
        materialCapacities: {
          "mild-steel": expect.objectContaining({ maxThicknessMm: 2, maxWidthMm: 2500 }),
          "galvanized-steel": expect.objectContaining({ maxThicknessMm: 2, maxWidthMm: 2500 }),
          "color-coated-steel": expect.objectContaining({ maxThicknessMm: 2, maxWidthMm: 2500 }),
          "stainless-steel": expect.objectContaining({ maxThicknessMm: 1, maxWidthMm: 2500 }),
          aluminum: expect.objectContaining({ maxThicknessMm: 3, maxWidthMm: 2500 }),
          copper: expect.objectContaining({ maxThicknessMm: 3, maxWidthMm: 2500 }),
        },
      }),
    ]);

    expect(SHEARING_SELECTOR_DATA.machineTypes.find((type) => type.id === "energy-saving-electric")?.modelCount).toBe(16);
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

  it("returns both newly supplied energy-saving models for their exact mild-steel requirements", () => {
    expect(matchShearingMachines({
      materialId: "mild-steel",
      requiredThicknessMm: 2,
      requiredCuttingLengthMm: 2000,
    })?.recommended).toMatchObject({
      modelCode: "Q11G-2X2000",
      machineTypeId: "energy-saving-electric",
      maxThicknessMm: 2,
      maxWidthMm: 2000,
    });

    expect(matchShearingMachines({
      materialId: "mild-steel",
      requiredThicknessMm: 2,
      requiredCuttingLengthMm: 2500,
    })?.recommended).toMatchObject({
      modelCode: "Q11G-2X2500",
      machineTypeId: "energy-saving-electric",
      maxThicknessMm: 2,
      maxWidthMm: 2500,
    });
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
