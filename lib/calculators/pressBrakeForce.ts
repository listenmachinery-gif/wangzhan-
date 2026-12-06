export type PressBrakeForceMaterial = {
  id: string;
  name: string;
  defaultTensileStrengthMpa: number;
};

export type PressBrakeForceInput = {
  tensileStrengthMpa: number;
  thicknessMm: number;
  bendLengthMm: number;
  dieOpeningMm: number;
};

export type PressBrakeForceErrors = Partial<Record<keyof PressBrakeForceInput, string>>;

export type PressBrakeForceResult = {
  forceKn: number;
  metricTonnes: number;
};

export const PRESS_BRAKE_FORCE_MATERIALS: readonly PressBrakeForceMaterial[] = [
  { id: "mild-steel", name: "Mild Steel", defaultTensileStrengthMpa: 400 },
  { id: "stainless-steel", name: "Stainless Steel", defaultTensileStrengthMpa: 600 },
  { id: "aluminum", name: "Aluminum", defaultTensileStrengthMpa: 250 },
  { id: "galvanized-steel", name: "Galvanized Steel", defaultTensileStrengthMpa: 400 },
  { id: "custom-material", name: "Custom Material", defaultTensileStrengthMpa: 400 },
] as const;

export const DEFAULT_PRESS_BRAKE_FORCE_INPUT: PressBrakeForceInput = {
  tensileStrengthMpa: 400,
  thicknessMm: 2,
  bendLengthMm: 1000,
  dieOpeningMm: 16,
};

const KN_PER_METRIC_TONNE_FORCE = 9.80665;

function isPositiveFinite(value: number) {
  return Number.isFinite(value) && value > 0;
}

export function validatePressBrakeForceInput(input: PressBrakeForceInput): PressBrakeForceErrors {
  const errors: PressBrakeForceErrors = {};
  if (!isPositiveFinite(input.tensileStrengthMpa)) {
    errors.tensileStrengthMpa = "Enter a tensile strength greater than 0 MPa.";
  }
  if (!isPositiveFinite(input.thicknessMm)) {
    errors.thicknessMm = "Enter a sheet thickness greater than 0 mm.";
  }
  if (!isPositiveFinite(input.bendLengthMm)) {
    errors.bendLengthMm = "Enter a bend length greater than 0 mm.";
  }
  if (!isPositiveFinite(input.dieOpeningMm)) {
    errors.dieOpeningMm = "Enter a V-die opening greater than 0 mm.";
  }
  return errors;
}

export function calculatePressBrakeForce(input: PressBrakeForceInput): PressBrakeForceResult | null {
  if (Object.keys(validatePressBrakeForceInput(input)).length) return null;
  const forceKn = (1.42 * input.tensileStrengthMpa * input.thicknessMm ** 2 * input.bendLengthMm)
    / (1000 * input.dieOpeningMm);
  if (!isPositiveFinite(forceKn)) return null;
  return {
    forceKn,
    metricTonnes: forceKn / KN_PER_METRIC_TONNE_FORCE,
  };
}

export function suggestVDieOpening(thicknessMm: number) {
  if (!isPositiveFinite(thicknessMm)) return null;
  return thicknessMm * 8;
}

export function getDieOpeningRatioWarning(input: Pick<PressBrakeForceInput, "thicknessMm" | "dieOpeningMm">) {
  if (!isPositiveFinite(input.thicknessMm) || !isPositiveFinite(input.dieOpeningMm)) return null;
  const ratio = input.dieOpeningMm / input.thicknessMm;
  if (ratio >= 6 && ratio <= 12) return null;
  return "The V-die opening is outside the common 6–12 × S air-bending range. Confirm material and tooling suitability before production.";
}
