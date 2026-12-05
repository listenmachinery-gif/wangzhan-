export type PressBrakeMaterial = {
  id: string;
  name: string;
  defaultUtsMpa: number;
  sourceNote: string;
};

const VERIFY_NOTE = "Engineering reference default within commonly published grade ranges; confirm the exact value on the material certificate.";

export const PRESS_BRAKE_MATERIALS: readonly PressBrakeMaterial[] = [
  { id: "mild-steel", name: "Mild Steel S235 / Q235 / A36", defaultUtsMpa: 450, sourceNote: VERIFY_NOTE },
  { id: "structural-steel", name: "Structural Steel S355 / Q355", defaultUtsMpa: 550, sourceNote: VERIFY_NOTE },
  { id: "stainless-steel-304", name: "Stainless Steel 304", defaultUtsMpa: 650, sourceNote: VERIFY_NOTE },
  { id: "stainless-steel-316", name: "Stainless Steel 316", defaultUtsMpa: 620, sourceNote: VERIFY_NOTE },
  { id: "high-strength-steel", name: "High-Strength Steel", defaultUtsMpa: 800, sourceNote: VERIFY_NOTE },
  { id: "aluminum-5052-h32", name: "Aluminum 5052-H32", defaultUtsMpa: 230, sourceNote: VERIFY_NOTE },
  { id: "aluminum-6061-t6", name: "Aluminum 6061-T6", defaultUtsMpa: 310, sourceNote: VERIFY_NOTE },
  { id: "copper", name: "Copper", defaultUtsMpa: 220, sourceNote: VERIFY_NOTE },
  { id: "brass", name: "Brass", defaultUtsMpa: 350, sourceNote: VERIFY_NOTE },
  { id: "custom", name: "Custom Material", defaultUtsMpa: 450, sourceNote: "User-defined reference value. Use the ultimate tensile strength stated on the material certificate." },
] as const;

export type DieOpeningMode = "minimum" | "optimal" | "maximum" | "custom";

export type PressBrakeDieRow = {
  thicknessMm: number;
  minimumMm: number;
  optimalMm: number;
  maximumMm: number;
};

export const PRESS_BRAKE_DIE_TABLE: readonly PressBrakeDieRow[] = [
  { thicknessMm: 0.5, minimumMm: 4, optimalMm: 4, maximumMm: 6 },
  { thicknessMm: 1, minimumMm: 6, optimalMm: 8, maximumMm: 10 },
  { thicknessMm: 1.2, minimumMm: 8, optimalMm: 10, maximumMm: 12 },
  { thicknessMm: 1.5, minimumMm: 10, optimalMm: 12, maximumMm: 16 },
  { thicknessMm: 2, minimumMm: 12, optimalMm: 16, maximumMm: 20 },
  { thicknessMm: 2.5, minimumMm: 16, optimalMm: 20, maximumMm: 24 },
  { thicknessMm: 3, minimumMm: 20, optimalMm: 24, maximumMm: 30 },
  { thicknessMm: 4, minimumMm: 24, optimalMm: 30, maximumMm: 40 },
  { thicknessMm: 5, minimumMm: 30, optimalMm: 40, maximumMm: 50 },
  { thicknessMm: 6, minimumMm: 40, optimalMm: 50, maximumMm: 60 },
  { thicknessMm: 8, minimumMm: 50, optimalMm: 60, maximumMm: 80 },
  { thicknessMm: 10, minimumMm: 60, optimalMm: 80, maximumMm: 100 },
  { thicknessMm: 12, minimumMm: 80, optimalMm: 100, maximumMm: 120 },
  { thicknessMm: 14, minimumMm: 100, optimalMm: 120, maximumMm: 160 },
  { thicknessMm: 15, minimumMm: 120, optimalMm: 125, maximumMm: 130 },
  { thicknessMm: 16, minimumMm: 125, optimalMm: 130, maximumMm: 160 },
  { thicknessMm: 18, minimumMm: 130, optimalMm: 160, maximumMm: 200 },
  { thicknessMm: 20, minimumMm: 160, optimalMm: 180, maximumMm: 200 },
  { thicknessMm: 22, minimumMm: 180, optimalMm: 200, maximumMm: 220 },
  { thicknessMm: 25, minimumMm: 200, optimalMm: 220, maximumMm: 250 },
] as const;

export type BendingMethod = "air" | "bottoming" | "coining";

export const PRESS_BRAKE_BENDING_METHODS = [
  { id: "air", name: "Air Bending", forceFactor: 1 },
  { id: "bottoming", name: "Bottoming", forceFactor: 3 },
  { id: "coining", name: "Coining", forceFactor: 6 },
] as const;
