import { describe, expect, it } from "vitest";

import { PRESS_BRAKE_DIE_TABLE, PRESS_BRAKE_MATERIALS } from "@/data/press-brake-tonnage-calculator";
import {
  DEFAULT_PRESS_BRAKE_CALCULATOR_STATE,
  calculatePressBrakeTonnage,
  getRecommendedDieOpening,
  inchesToMm,
  ksiToMpa,
  mmToInches,
  mpaToKsi,
  parseCalculatorState,
  serializeCalculatorState,
  validatePressBrakeCalculatorInput,
} from "@/lib/category-page/press-brake-tonnage-calculator";

describe("press brake tonnage calculator", () => {
  it("matches the supplied 3 mm mild-steel air-bending example without intermediate rounding", () => {
    const result = calculatePressBrakeTonnage(DEFAULT_PRESS_BRAKE_CALCULATOR_STATE);

    expect(result).not.toBeNull();
    expect(result?.requiredForceKn).toBeCloseTo(239.625, 9);
    expect(result?.metricTons).toBeCloseTo(24.434949753, 8);
    expect(result?.usTons).toBeCloseTo(26.934921495, 8);
    expect(result?.forcePerMeterKn).toBeCloseTo(239.625, 9);
    expect(result?.insideRadiusMm).toBeCloseTo(3.84, 9);
    expect(result?.minimumFlangeMm).toBeCloseTo(18.72, 9);
    expect(result?.recommendedCapacityMetricTons).toBeCloseTo(30.543687192, 8);
    expect(result?.dieOpeningMm).toBe(24);
    expect(result?.dieThicknessRatio).toBe(8);
  });

  it("uses a maintainable die chart and selects the next safe row between listed thicknesses", () => {
    expect(PRESS_BRAKE_DIE_TABLE.length).toBeGreaterThan(15);
    expect(getRecommendedDieOpening(3, "minimum")).toBe(20);
    expect(getRecommendedDieOpening(3, "optimal")).toBe(24);
    expect(getRecommendedDieOpening(3, "maximum")).toBe(30);
    expect(getRecommendedDieOpening(3.1, "optimal")).toBe(30);
    expect(getRecommendedDieOpening(26, "optimal")).toBeNull();
  });

  it("applies bottoming and coining factors while withholding the air-bend radius estimate", () => {
    const bottoming = calculatePressBrakeTonnage({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, bendingMethod: "bottoming" });
    const coining = calculatePressBrakeTonnage({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, bendingMethod: "coining" });

    expect(bottoming?.requiredForceKn).toBeCloseTo(239.625 * 3, 9);
    expect(bottoming?.insideRadiusMm).toBeNull();
    expect(coining?.requiredForceKn).toBeCloseTo(239.625 * 6, 9);
    expect(coining?.insideRadiusMm).toBeNull();
  });

  it("uses custom material strength, die opening, length, and safety margin", () => {
    const result = calculatePressBrakeTonnage({
      ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE,
      materialId: "custom",
      tensileStrengthMpa: 700,
      thicknessMm: 5,
      bendLengthMm: 2000,
      dieMode: "custom",
      customDieOpeningMm: 42,
      safetyMarginPercent: 10,
    });

    expect(result?.requiredForceKn).toBeCloseTo(1.42 * 700 * 25 * 2000 / (1000 * 42), 9);
    expect(result?.recommendedCapacityKn).toBeCloseTo((result?.requiredForceKn ?? 0) * 1.1, 9);
  });

  it("converts metric and imperial display values without changing the physical quantity", () => {
    expect(inchesToMm(mmToInches(25.4))).toBeCloseTo(25.4, 12);
    expect(ksiToMpa(mpaToKsi(450))).toBeCloseTo(450, 12);
  });

  it("rejects empty, zero, negative, non-finite, out-of-range and unavailable preset inputs", () => {
    expect(validatePressBrakeCalculatorInput({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, tensileStrengthMpa: 0 })).toHaveProperty("tensileStrengthMpa");
    expect(validatePressBrakeCalculatorInput({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, thicknessMm: -1 })).toHaveProperty("thicknessMm");
    expect(validatePressBrakeCalculatorInput({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, bendLengthMm: Number.POSITIVE_INFINITY })).toHaveProperty("bendLengthMm");
    expect(validatePressBrakeCalculatorInput({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, dieMode: "custom", customDieOpeningMm: 0 })).toHaveProperty("dieOpeningMm");
    expect(validatePressBrakeCalculatorInput({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, safetyMarginPercent: 31 })).toHaveProperty("safetyMarginPercent");
    expect(validatePressBrakeCalculatorInput({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, thicknessMm: 26, dieMode: "optimal" })).toHaveProperty("dieOpeningMm");
    expect(calculatePressBrakeTonnage({ ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE, bendLengthMm: 0 })).toBeNull();
  });

  it("provides all requested materials with editable reference strengths", () => {
    expect(PRESS_BRAKE_MATERIALS.map((material) => material.id)).toEqual([
      "mild-steel",
      "structural-steel",
      "stainless-steel-304",
      "stainless-steel-316",
      "high-strength-steel",
      "aluminum-5052-h32",
      "aluminum-6061-t6",
      "copper",
      "brass",
      "custom",
    ]);
    expect(PRESS_BRAKE_MATERIALS.every((material) => material.sourceNote.length > 20)).toBe(true);
  });

  it("round-trips valid state through URL parameters and ignores malformed values", () => {
    const state = {
      ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE,
      materialId: "stainless-steel-304",
      tensileStrengthMpa: 650,
      thicknessMm: 4.25,
      bendLengthMm: 1750,
      dieMode: "custom" as const,
      customDieOpeningMm: 36,
      bendingMethod: "bottoming" as const,
      unitSystem: "imperial" as const,
      safetyMarginPercent: 18,
    };

    expect(parseCalculatorState(serializeCalculatorState(state))).toEqual(state);
    expect(parseCalculatorState(new URLSearchParams("pb_t=oops&pb_l=1750&pb_margin=99"))).toEqual({
      ...DEFAULT_PRESS_BRAKE_CALCULATOR_STATE,
      bendLengthMm: 1750,
    });
  });
});
