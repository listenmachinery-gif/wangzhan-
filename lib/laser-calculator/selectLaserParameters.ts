import type { LaserPowerCalculatorContent } from "@/lib/category-page/types";

export type LaserAssistGas = "oxygen" | "nitrogen" | "air";
export type LaserPerformance = "economy" | "balanced" | "high";

export type LaserSelectorInput = {
  materialId: string;
  thicknessMm: number;
  assistGas: LaserAssistGas;
  performance: LaserPerformance;
};

export type LaserSelectorValidationErrors = Partial<Record<
  "material" | "thickness" | "assistGas" | "performance",
  string
>>;

type RangeResult = { min: number; max: number; unit: string };

export type LaserSelectorResult = {
  status: "supported" | "reference-only" | "unsupported" | "invalid";
  laserPowerKw: number | null;
  cuttingSpeed: RangeResult | null;
  gasPressure: RangeResult | null;
  nozzle: { diameter: number; type: "single" | "double" } | null;
  focusPosition: (RangeResult & { reference: string }) | null;
  cuttingHeight: RangeResult | null;
  matchedProcessId: string | null;
  message: string;
};

export function validateLaserSelectorInput(
  input: LaserSelectorInput,
  config: LaserPowerCalculatorContent,
): LaserSelectorValidationErrors {
  const errors: LaserSelectorValidationErrors = {};
  const material = config.materials.find((candidate) => candidate.enabled && candidate.id === input.materialId);
  if (!material) errors.material = "Select an available cutting material.";
  if (!Number.isFinite(input.thicknessMm) || input.thicknessMm <= 0) {
    errors.thickness = "Material thickness must be greater than 0 mm.";
  }
  if (!(["oxygen", "nitrogen", "air"] as const).includes(input.assistGas)) {
    errors.assistGas = "Select a valid assist gas.";
  } else if (material && !material.allowedGases.includes(input.assistGas)) {
    errors.assistGas = `${material.name} is not configured for this assist gas.`;
  }
  if (!(["economy", "balanced", "high"] as const).includes(input.performance)) {
    errors.performance = "Select a valid performance priority.";
  }
  return errors;
}

function nullableRange(min: number | null, max: number | null, unit: string): RangeResult | null {
  return min === null || max === null ? null : { min, max, unit };
}

function emptyResult(
  status: LaserSelectorResult["status"],
  laserPowerKw: number | null,
  message: string,
): LaserSelectorResult {
  return {
    status,
    laserPowerKw,
    cuttingSpeed: null,
    gasPressure: null,
    nozzle: null,
    focusPosition: null,
    cuttingHeight: null,
    matchedProcessId: null,
    message,
  };
}

export function selectLaserParameters(
  input: LaserSelectorInput,
  config: LaserPowerCalculatorContent,
): LaserSelectorResult {
  if (Object.keys(validateLaserSelectorInput(input, config)).length) {
    return emptyResult("invalid", null, "Enter a valid material, thickness, assist gas and performance priority.");
  }

  const enabledPowers = new Set(config.availablePowersKw);
  const reference = [...config.referenceTable]
    .filter((row) => enabledPowers.has(row.laserPowerKw))
    .sort((left, right) => left.laserPowerKw - right.laserPowerKw)
    .find((row) => (row.maxThicknessByMaterial[input.materialId] ?? 0) >= input.thicknessMm);

  if (!reference) return emptyResult("unsupported", null, config.unsupportedLabel);

  const process = config.activeLaserSource && config.activeCuttingHead && config.activeNozzleType
    ? config.processRecords.find((record) =>
    record.enabled
    && record.verificationStatus === "verified"
    && record.material === input.materialId
    && record.thicknessMm === input.thicknessMm
    && record.assistGas === input.assistGas
    && record.performance === input.performance
    && record.laserPowerKw === reference.laserPowerKw
    && record.laserSource === config.activeLaserSource
    && record.cuttingHead === config.activeCuttingHead
    && record.nozzleType === config.activeNozzleType,
    )
    : undefined;

  if (!process) return emptyResult("reference-only", reference.laserPowerKw, config.referenceOnlyLabel);

  return {
    status: "supported",
    laserPowerKw: reference.laserPowerKw,
    cuttingSpeed: nullableRange(process.speedMin, process.speedMax, "m/min"),
    gasPressure: nullableRange(process.pressureMin, process.pressureMax, "bar"),
    nozzle: process.nozzleDiameter === null || process.nozzleType === null
      ? null
      : { diameter: process.nozzleDiameter, type: process.nozzleType },
    focusPosition: process.focusMin === null || process.focusMax === null || !process.focusReference
      ? null
      : {
          min: process.focusMin,
          max: process.focusMax,
          unit: "mm",
          reference: process.focusReference,
        },
    cuttingHeight: nullableRange(process.cuttingHeightMin, process.cuttingHeightMax, "mm"),
    matchedProcessId: process.id,
    message: `Verified process record: ${process.sourceName}`,
  };
}
