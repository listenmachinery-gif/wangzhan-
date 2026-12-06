import { describe, expect, it } from "vitest";

import {
  DEFAULT_PRESS_BRAKE_FORCE_INPUT,
  PRESS_BRAKE_FORCE_MATERIALS,
  calculatePressBrakeForce,
  getDieOpeningRatioWarning,
  suggestVDieOpening,
  validatePressBrakeForceInput,
} from "@/lib/calculators/pressBrakeForce";

describe("press brake air-bending force calculation", () => {
  it("calculates the specified default result without intermediate rounding", () => {
    const result = calculatePressBrakeForce(DEFAULT_PRESS_BRAKE_FORCE_INPUT);

    expect(result?.forceKn).toBe(142);
    expect(result?.metricTonnes).toBeCloseTo(14.4799702243, 10);
    expect(result?.metricTonnes.toFixed(2)).toBe("14.48");
  });

  it("follows the square, linear and inverse relationships in the formula", () => {
    const baseline = calculatePressBrakeForce(DEFAULT_PRESS_BRAKE_FORCE_INPUT)!;
    const doubledThickness = calculatePressBrakeForce({ ...DEFAULT_PRESS_BRAKE_FORCE_INPUT, thicknessMm: 4 })!;
    const doubledLength = calculatePressBrakeForce({ ...DEFAULT_PRESS_BRAKE_FORCE_INPUT, bendLengthMm: 2000 })!;
    const doubledDie = calculatePressBrakeForce({ ...DEFAULT_PRESS_BRAKE_FORCE_INPUT, dieOpeningMm: 32 })!;

    expect(doubledThickness.forceKn).toBeCloseTo(baseline.forceKn * 4, 10);
    expect(doubledLength.forceKn).toBeCloseTo(baseline.forceKn * 2, 10);
    expect(doubledDie.forceKn).toBeCloseTo(baseline.forceKn / 2, 10);
  });

  it("rejects zero, negative, empty-equivalent and non-finite engineering inputs", () => {
    const invalidValues = [0, -1, Number.NaN, Number.POSITIVE_INFINITY];

    for (const value of invalidValues) {
      const input = { ...DEFAULT_PRESS_BRAKE_FORCE_INPUT, thicknessMm: value };
      expect(calculatePressBrakeForce(input)).toBeNull();
      expect(validatePressBrakeForceInput(input).thicknessMm).toBeTruthy();
    }
  });

  it("provides the V = 8 × S suggestion and a non-blocking unusual-ratio warning", () => {
    expect(suggestVDieOpening(2)).toBe(16);
    expect(suggestVDieOpening(2.5)).toBe(20);
    expect(suggestVDieOpening(0)).toBeNull();
    expect(getDieOpeningRatioWarning({ thicknessMm: 2, dieOpeningMm: 16 })).toBeNull();
    expect(getDieOpeningRatioWarning({ thicknessMm: 2, dieOpeningMm: 8 })).toContain("6–12 × S");
    expect(getDieOpeningRatioWarning({ thicknessMm: 2, dieOpeningMm: 30 })).toContain("6–12 × S");
  });

  it("uses the requested editable reference strengths", () => {
    expect(PRESS_BRAKE_FORCE_MATERIALS.map(({ id, name, defaultTensileStrengthMpa }) => ({ id, name, defaultTensileStrengthMpa }))).toEqual([
      { id: "mild-steel", name: "Mild Steel", defaultTensileStrengthMpa: 400 },
      { id: "stainless-steel", name: "Stainless Steel", defaultTensileStrengthMpa: 600 },
      { id: "aluminum", name: "Aluminum", defaultTensileStrengthMpa: 250 },
      { id: "galvanized-steel", name: "Galvanized Steel", defaultTensileStrengthMpa: 400 },
      { id: "custom-material", name: "Custom Material", defaultTensileStrengthMpa: 400 },
    ]);
  });
});
