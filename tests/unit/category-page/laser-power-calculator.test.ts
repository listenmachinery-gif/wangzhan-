import { describe, expect, it } from "vitest";

import {
  DEFAULT_LASER_POWER_CALCULATOR_CONTENT,
} from "@/lib/category-page/laser-power-calculator";
import type { LaserPowerCalculatorContent } from "@/lib/category-page/types";
import {
  selectLaserParameters,
  validateLaserSelectorInput,
} from "@/lib/laser-calculator/selectLaserParameters";

const defaults = DEFAULT_LASER_POWER_CALCULATOR_CONTENT;

type ProcessRecord = LaserPowerCalculatorContent["processRecords"][number];

function verifiedRecord(overrides: Partial<ProcessRecord> = {}): ProcessRecord {
  return {
    id: "mild-6-o2-3kw-balanced",
    enabled: true,
    material: "mild-steel",
    materialGrade: "S235",
    thicknessMm: 6,
    assistGas: "oxygen",
    performance: "balanced",
    laserPowerKw: 3,
    speedMin: 0.9,
    speedMax: 1.2,
    pressureMin: 0.8,
    pressureMax: 1.2,
    nozzleDiameter: 1.5,
    nozzleType: "double",
    focusMin: 2.5,
    focusMax: 4.5,
    focusReference: "relative-to-sheet-surface",
    cuttingHeightMin: 0.8,
    cuttingHeightMax: 1.2,
    laserSource: "Source A",
    cuttingHead: "Head A",
    sourceName: "ZYRON cutting trial 2026-12-01",
    sourceUrl: "",
    verificationStatus: "verified",
    lastVerifiedAt: "2026-12-01",
    ...overrides,
  };
}

describe("fiber laser power selector", () => {
  it("contains 10 reference power rows and 40 capacity cells", () => {
    expect(defaults.referenceTable).toHaveLength(10);
    expect(defaults.referenceTable.flatMap((row) => Object.values(row.maxThicknessByMaterial))).toHaveLength(40);
    expect(defaults.processRecords).toHaveLength(0);
  });

  it("returns a 3 kW reference-only result for the default example without fake process parameters", () => {
    const result = selectLaserParameters({
      materialId: "mild-steel",
      thicknessMm: 6,
      assistGas: "oxygen",
      performance: "balanced",
    }, defaults);

    expect(result).toMatchObject({
      status: "reference-only",
      laserPowerKw: 3,
      cuttingSpeed: null,
      gasPressure: null,
      nozzle: null,
      focusPosition: null,
      cuttingHeight: null,
      matchedProcessId: null,
    });
  });

  it("selects the smallest enabled reference power that covers the thickness", () => {
    expect(selectLaserParameters({
      materialId: "stainless-steel",
      thicknessMm: 16,
      assistGas: "nitrogen",
      performance: "balanced",
    }, defaults).laserPowerKw).toBe(12);
    expect(selectLaserParameters({
      materialId: "aluminum",
      thicknessMm: 19,
      assistGas: "air",
      performance: "balanced",
    }, defaults).laserPowerKw).toBe(30);
  });

  it("does not shift the chart power for economy or high performance without supporting records", () => {
    const powers = (["economy", "balanced", "high"] as const).map((performance) => selectLaserParameters({
      materialId: "mild-steel",
      thicknessMm: 6,
      assistGas: "oxygen",
      performance,
    }, defaults).laserPowerKw);
    expect(powers).toEqual([3, 3, 3]);
  });

  it("returns unsupported above the reference range", () => {
    expect(selectLaserParameters({
      materialId: "brass",
      thicknessMm: 36,
      assistGas: "nitrogen",
      performance: "balanced",
    }, defaults)).toMatchObject({ status: "unsupported", laserPowerKw: null });
  });

  it("rejects invalid numbers, unknown materials, and incompatible gases", () => {
    expect(validateLaserSelectorInput({
      materialId: "mild-steel",
      thicknessMm: 0,
      assistGas: "oxygen",
      performance: "balanced",
    }, defaults)).toHaveProperty("thickness");
    expect(validateLaserSelectorInput({
      materialId: "unknown",
      thicknessMm: 1,
      assistGas: "oxygen",
      performance: "balanced",
    }, defaults)).toHaveProperty("material");
    expect(validateLaserSelectorInput({
      materialId: "stainless-steel",
      thicknessMm: 1,
      assistGas: "oxygen",
      performance: "balanced",
    }, defaults)).toHaveProperty("assistGas");
  });

  it("returns supported only for an exact enabled verified process record and active hardware", () => {
    const config = {
      ...defaults,
      activeLaserSource: "Source A",
      activeCuttingHead: "Head A",
      activeNozzleType: "double" as const,
      processRecords: [verifiedRecord()],
    };
    const result = selectLaserParameters({
      materialId: "mild-steel",
      thicknessMm: 6,
      assistGas: "oxygen",
      performance: "balanced",
    }, config);

    expect(result).toMatchObject({
      status: "supported",
      laserPowerKw: 3,
      cuttingSpeed: { min: 0.9, max: 1.2, unit: "m/min" },
      gasPressure: { min: 0.8, max: 1.2, unit: "bar" },
      nozzle: { diameter: 1.5, type: "double" },
      focusPosition: { min: 2.5, max: 4.5, unit: "mm", reference: "relative-to-sheet-surface" },
      cuttingHeight: { min: 0.8, max: 1.2, unit: "mm" },
      matchedProcessId: "mild-6-o2-3kw-balanced",
    });
  });

  it.each<[string, Partial<ProcessRecord>]>([
    ["unverified record", { verificationStatus: "unverified" }],
    ["disabled record", { enabled: false }],
    ["different performance", { performance: "high" }],
    ["different source", { laserSource: "Source B" }],
    ["different head", { cuttingHead: "Head B" }],
    ["different nozzle", { nozzleType: "single" }],
  ])("keeps reference-only status for %s", (_label, recordOverrides) => {
    const result = selectLaserParameters({
      materialId: "mild-steel",
      thicknessMm: 6,
      assistGas: "oxygen",
      performance: "balanced",
    }, {
      ...defaults,
      activeLaserSource: "Source A",
      activeCuttingHead: "Head A",
      activeNozzleType: "double",
      processRecords: [verifiedRecord(recordOverrides)],
    });
    expect(result.status).toBe("reference-only");
    expect(result.matchedProcessId).toBeNull();
  });

  it("keeps unavailable fields null when a verified record is incomplete", () => {
    const result = selectLaserParameters({
      materialId: "mild-steel",
      thicknessMm: 6,
      assistGas: "oxygen",
      performance: "balanced",
    }, {
      ...defaults,
      activeLaserSource: "Source A",
      activeCuttingHead: "Head A",
      activeNozzleType: "double",
      processRecords: [verifiedRecord({ speedMin: null, speedMax: null, focusMin: null, focusMax: null })],
    });
    expect(result.status).toBe("supported");
    expect(result.cuttingSpeed).toBeNull();
    expect(result.focusPosition).toBeNull();
  });
});
