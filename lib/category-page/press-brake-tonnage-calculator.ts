import {
  PRESS_BRAKE_BENDING_METHODS,
  PRESS_BRAKE_DIE_TABLE,
  PRESS_BRAKE_MATERIALS,
  type BendingMethod,
  type DieOpeningMode,
} from "@/data/press-brake-tonnage-calculator";

export type UnitSystem = "metric" | "imperial";

export type PressBrakeCalculatorState = {
  materialId: string;
  tensileStrengthMpa: number;
  thicknessMm: number;
  bendLengthMm: number;
  dieMode: DieOpeningMode;
  customDieOpeningMm: number;
  bendingMethod: BendingMethod;
  unitSystem: UnitSystem;
  safetyMarginPercent: number;
};

export type PressBrakeCalculatorErrors = Partial<Record<
  "materialId" | "tensileStrengthMpa" | "thicknessMm" | "bendLengthMm" | "dieOpeningMm" | "bendingMethod" | "safetyMarginPercent",
  string
>>;

export type PressBrakeCalculatorResult = {
  requiredForceKn: number;
  requiredForceLbf: number;
  metricTons: number;
  usTons: number;
  forcePerMeterKn: number;
  forcePerMeterMetricTons: number;
  forcePerFootLbf: number;
  forcePerFootUsTons: number;
  dieOpeningMm: number;
  dieThicknessRatio: number;
  insideRadiusMm: number | null;
  minimumFlangeMm: number;
  recommendedCapacityKn: number;
  recommendedCapacityMetricTons: number;
  recommendedCapacityUsTons: number;
};

export const DEFAULT_PRESS_BRAKE_CALCULATOR_STATE: PressBrakeCalculatorState = {
  materialId: "mild-steel",
  tensileStrengthMpa: 450,
  thicknessMm: 3,
  bendLengthMm: 1000,
  dieMode: "optimal",
  customDieOpeningMm: 24,
  bendingMethod: "air",
  unitSystem: "metric",
  safetyMarginPercent: 25,
};

const KN_TO_LBF = 224.80894387096;
const KN_PER_METRIC_TON = 9.80665;
const NEWTONS_PER_US_TON = 8896.443230521;
const MM_PER_INCH = 25.4;
const MPA_PER_KSI = 6.894757293168;
const FEET_PER_METER = 3.2808398950131;

export function mmToInches(value: number) {
  return value / MM_PER_INCH;
}

export function inchesToMm(value: number) {
  return value * MM_PER_INCH;
}

export function mpaToKsi(value: number) {
  return value / MPA_PER_KSI;
}

export function ksiToMpa(value: number) {
  return value * MPA_PER_KSI;
}

export function getRecommendedDieOpening(thicknessMm: number, mode: Exclude<DieOpeningMode, "custom">) {
  if (!Number.isFinite(thicknessMm) || thicknessMm <= 0) return null;
  const row = PRESS_BRAKE_DIE_TABLE.find((candidate) => candidate.thicknessMm + Number.EPSILON >= thicknessMm);
  if (!row) return null;
  if (mode === "minimum") return row.minimumMm;
  if (mode === "maximum") return row.maximumMm;
  return row.optimalMm;
}

export function resolveDieOpeningMm(state: PressBrakeCalculatorState) {
  return state.dieMode === "custom"
    ? state.customDieOpeningMm
    : getRecommendedDieOpening(state.thicknessMm, state.dieMode);
}

function isPositiveFinite(value: number) {
  return Number.isFinite(value) && value > 0;
}

export function validatePressBrakeCalculatorInput(state: PressBrakeCalculatorState): PressBrakeCalculatorErrors {
  const errors: PressBrakeCalculatorErrors = {};
  if (!PRESS_BRAKE_MATERIALS.some((material) => material.id === state.materialId)) errors.materialId = "Select a valid material.";
  if (!isPositiveFinite(state.tensileStrengthMpa) || state.tensileStrengthMpa > 5_000) errors.tensileStrengthMpa = "Enter a tensile strength greater than 0 and no more than 5,000 MPa.";
  const thicknessIsValid = isPositiveFinite(state.thicknessMm) && state.thicknessMm <= 60;
  if (!thicknessIsValid) errors.thicknessMm = "Enter a sheet thickness greater than 0 and no more than 60 mm.";
  if (!isPositiveFinite(state.bendLengthMm) || state.bendLengthMm > 20_000) errors.bendLengthMm = "Enter a bend length greater than 0 and no more than 20,000 mm.";
  const dieOpeningMm = resolveDieOpeningMm(state);
  if (thicknessIsValid && dieOpeningMm === null) errors.dieOpeningMm = "The die chart covers 0.5–25 mm sheet. Select Custom and enter the actual die opening.";
  else if (dieOpeningMm !== null && (!isPositiveFinite(dieOpeningMm) || dieOpeningMm > 2_000)) errors.dieOpeningMm = "Enter a die opening greater than 0 and no more than 2,000 mm.";
  if (!PRESS_BRAKE_BENDING_METHODS.some((method) => method.id === state.bendingMethod)) errors.bendingMethod = "Select a valid bending method.";
  if (!Number.isFinite(state.safetyMarginPercent) || state.safetyMarginPercent < 0 || state.safetyMarginPercent > 30) errors.safetyMarginPercent = "Safety margin must be between 0% and 30%.";
  return errors;
}

export function calculatePressBrakeTonnage(state: PressBrakeCalculatorState): PressBrakeCalculatorResult | null {
  if (Object.keys(validatePressBrakeCalculatorInput(state)).length) return null;
  const dieOpeningMm = resolveDieOpeningMm(state);
  const method = PRESS_BRAKE_BENDING_METHODS.find((candidate) => candidate.id === state.bendingMethod);
  if (dieOpeningMm === null || !method) return null;

  const requiredForceKn = (1.42 * state.tensileStrengthMpa * state.thicknessMm ** 2 * state.bendLengthMm)
    / (1000 * dieOpeningMm) * method.forceFactor;
  if (!Number.isFinite(requiredForceKn) || requiredForceKn <= 0) return null;
  const metricTons = requiredForceKn / KN_PER_METRIC_TON;
  const usTons = requiredForceKn * 1000 / NEWTONS_PER_US_TON;
  const lengthMeters = state.bendLengthMm / 1000;
  const safetyFactor = 1 + state.safetyMarginPercent / 100;
  const recommendedCapacityKn = requiredForceKn * safetyFactor;

  return {
    requiredForceKn,
    requiredForceLbf: requiredForceKn * KN_TO_LBF,
    metricTons,
    usTons,
    forcePerMeterKn: requiredForceKn / lengthMeters,
    forcePerMeterMetricTons: metricTons / lengthMeters,
    forcePerFootLbf: requiredForceKn * KN_TO_LBF / (lengthMeters * FEET_PER_METER),
    forcePerFootUsTons: usTons / (lengthMeters * FEET_PER_METER),
    dieOpeningMm,
    dieThicknessRatio: dieOpeningMm / state.thicknessMm,
    insideRadiusMm: state.bendingMethod === "air" ? dieOpeningMm * 0.16 : null,
    minimumFlangeMm: dieOpeningMm * 0.78,
    recommendedCapacityKn,
    recommendedCapacityMetricTons: recommendedCapacityKn / KN_PER_METRIC_TON,
    recommendedCapacityUsTons: recommendedCapacityKn * 1000 / NEWTONS_PER_US_TON,
  };
}

const URL_KEYS = ["pb_material", "pb_uts", "pb_t", "pb_l", "pb_die_mode", "pb_v", "pb_method", "pb_unit", "pb_margin"] as const;

export function serializeCalculatorState(state: PressBrakeCalculatorState) {
  return new URLSearchParams({
    pb_material: state.materialId,
    pb_uts: String(state.tensileStrengthMpa),
    pb_t: String(state.thicknessMm),
    pb_l: String(state.bendLengthMm),
    pb_die_mode: state.dieMode,
    pb_v: String(state.customDieOpeningMm),
    pb_method: state.bendingMethod,
    pb_unit: state.unitSystem,
    pb_margin: String(state.safetyMarginPercent),
  });
}

export function parseCalculatorState(params: URLSearchParams): PressBrakeCalculatorState {
  if (!URL_KEYS.some((key) => params.has(key))) return DEFAULT_PRESS_BRAKE_CALCULATOR_STATE;
  const materialId = params.get("pb_material") ?? "";
  const dieMode = params.get("pb_die_mode") as DieOpeningMode | null;
  const bendingMethod = params.get("pb_method") as BendingMethod | null;
  const unitSystem = params.get("pb_unit") as UnitSystem | null;
  const candidate: PressBrakeCalculatorState = {
    materialId,
    tensileStrengthMpa: Number(params.get("pb_uts")),
    thicknessMm: Number(params.get("pb_t")),
    bendLengthMm: Number(params.get("pb_l")),
    dieMode: dieMode ?? "optimal",
    customDieOpeningMm: Number(params.get("pb_v")),
    bendingMethod: bendingMethod ?? "air",
    unitSystem: unitSystem ?? "metric",
    safetyMarginPercent: Number(params.get("pb_margin")),
  };
  if (!["minimum", "optimal", "maximum", "custom"].includes(candidate.dieMode)
    || !["air", "bottoming", "coining"].includes(candidate.bendingMethod)
    || !["metric", "imperial"].includes(candidate.unitSystem)
    || Object.keys(validatePressBrakeCalculatorInput(candidate)).length) return DEFAULT_PRESS_BRAKE_CALCULATOR_STATE;
  return candidate;
}
