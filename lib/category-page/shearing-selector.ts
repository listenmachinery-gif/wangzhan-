import selectorData from "@/data/shearing-machine-selector-data.json";

import type { CategoryShearingSelectorContent } from "@/lib/category-page/types";

type Material = {
  id: string;
  name: string;
  tensileStrengthMpa: number;
};

type MachineType = {
  id: string;
  name: string;
  modelCount: number;
};

type MaterialCapacity = {
  material: string;
  tensileStrengthMpa: number;
  maxThicknessMm: number;
  maxWidthMm: number;
};

type MachineModel = {
  modelCode: string;
  machineTypeId: string;
  nominalThicknessMm: number;
  maxCuttingWidthMm: number;
  materialCapacities: Record<string, MaterialCapacity>;
};

type ShearingSelectorDataset = {
  schemaVersion: string;
  datasetName: string;
  inputLimits: {
    thicknessMm: { exclusiveMin: number; max: number };
    cuttingWidthMm: { exclusiveMin: number; max: number };
  };
  materials: Material[];
  machineTypes: MachineType[];
  models: MachineModel[];
};

export type ShearingSelectorInput = {
  materialId: string;
  requiredThicknessMm: number;
  requiredCuttingLengthMm: number;
};

export type ShearingSelectorCandidate = {
  modelCode: string;
  machineTypeId: string;
  machineTypeName: string;
  material: Material;
  maxThicknessMm: number;
  maxWidthMm: number;
  productHref: string;
};

export type ShearingSelectorMatch = {
  recommended: ShearingSelectorCandidate;
  alternative: ShearingSelectorCandidate | null;
  sameCuttingCapacity: boolean;
};

export type ShearingSelectorValidationErrors = Partial<Record<
  "material" | "thickness" | "cuttingLength",
  string
>>;

export const SHEARING_SELECTOR_DATA = selectorData as ShearingSelectorDataset;

export const DEFAULT_SHEARING_SELECTOR_CONTENT: CategoryShearingSelectorContent = {
  layout: "MACHINE_SELECTOR",
  enabled: true,
  anchorId: "machine-selector",
  navigationLabel: "Machine Selector",
  showInNavigation: true,
  eyebrow: "SMART MACHINE SELECTOR",
  title: "Find the Right Shearing Machine for Your Production",
  description: "Match your material, cutting thickness and working width with the right machine.",
  formTitle: "YOUR CUTTING REQUIREMENTS",
  formDescription: "Enter your actual material and cutting requirements.",
  materialLabel: "Material",
  materialPlaceholder: "Select material",
  thicknessLabel: "Required Cutting Thickness",
  thicknessPlaceholder: "Enter thickness",
  lengthLabel: "Required Cutting Length",
  lengthPlaceholder: "Enter cutting length",
  submitLabel: "FIND MY MACHINE",
  resetLabel: "RESET",
  steps: [
    {
      id: "select-material",
      number: "01",
      title: "SELECT MATERIAL",
      description: "Choose the material from 6 options with its tensile strength.",
    },
    {
      id: "enter-dimensions",
      number: "02",
      title: "ENTER DIMENSIONS",
      description: "Input the required cutting thickness (> 0 – 60 mm) and cutting width (> 0 – 6000 mm).",
    },
    {
      id: "get-match",
      number: "03",
      title: "GET YOUR MATCH",
      description: "Get the recommended machine and an alternative option with matching models.",
    },
  ],
  modalTitle: "YOUR MACHINE MATCHES",
  bestMatchLabel: "BEST MATCH",
  alternativeLabel: "ALTERNATIVE OPTION",
  modelLabel: "Model:",
  maxThicknessLabel: "Max. Thickness",
  maxWidthLabel: "Max. Width",
  sameCapacityLabel: "SAME CUTTING CAPACITY",
  successMessage: "Both options meet your selected cutting requirements.",
  viewMachineLabel: "VIEW MACHINE",
  quoteLabel: "REQUEST A QUOTE",
  quoteHref: "/contact",
  noMatchTitle: "NO MATCHING MODEL FOUND",
  noMatchDescription: "We could not find a machine in our current range that meets both your selected cutting thickness and working width.",
  noMatchCtaLabel: "TALK TO OUR ENGINEERS",
  noMatchCtaHref: "/contact?category=shearing-machines",
};

const productHrefByMachineType: Record<string, string> = {
  foot: "/products/foot-shear",
  "small-electric": "/products/compact-electric-shearing-machine",
  "energy-saving-electric": "/products/energy-saving-electric-shearing-machine",
  "hydraulic-swing-beam": "/products/hydraulic-swing-beam-shear",
  "hydraulic-guillotine": "/products/hydraulic-guillotine-shear",
};

function validNumber(raw: string) {
  if (!raw.trim()) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function validateShearingSelectorInput(input: {
  materialId: string;
  thickness: string;
  cuttingLength: string;
}): ShearingSelectorValidationErrors {
  const errors: ShearingSelectorValidationErrors = {};
  const materialExists = SHEARING_SELECTOR_DATA.materials.some((material) => material.id === input.materialId);
  if (!materialExists) errors.material = "Please select a material.";

  const thickness = validNumber(input.thickness);
  if (thickness === null) {
    errors.thickness = "Please enter a valid cutting thickness.";
  } else if (thickness <= SHEARING_SELECTOR_DATA.inputLimits.thicknessMm.exclusiveMin || thickness > SHEARING_SELECTOR_DATA.inputLimits.thicknessMm.max) {
    errors.thickness = "Cutting thickness must be greater than 0 and no more than 60 mm.";
  }

  const cuttingLength = validNumber(input.cuttingLength);
  if (cuttingLength === null) {
    errors.cuttingLength = "Please enter a valid cutting length.";
  } else if (cuttingLength <= SHEARING_SELECTOR_DATA.inputLimits.cuttingWidthMm.exclusiveMin || cuttingLength > SHEARING_SELECTOR_DATA.inputLimits.cuttingWidthMm.max) {
    errors.cuttingLength = "Cutting length must be greater than 0 and no more than 6000 mm.";
  }

  return errors;
}

export function matchShearingMachines(input: ShearingSelectorInput): ShearingSelectorMatch | null {
  const material = SHEARING_SELECTOR_DATA.materials.find((candidate) => candidate.id === input.materialId);
  if (!material) return null;

  const machineTypeOrder = new Map(
    SHEARING_SELECTOR_DATA.machineTypes.map((machineType, index) => [machineType.id, index]),
  );
  const machineTypes = new Map(
    SHEARING_SELECTOR_DATA.machineTypes.map((machineType) => [machineType.id, machineType]),
  );

  const eligible = SHEARING_SELECTOR_DATA.models.flatMap((model) => {
    const capacity = model.materialCapacities[input.materialId];
    if (!capacity
      || capacity.maxThicknessMm < input.requiredThicknessMm
      || capacity.maxWidthMm < input.requiredCuttingLengthMm) return [];
    const machineType = machineTypes.get(model.machineTypeId);
    if (!machineType) return [];
    return [{
      modelCode: model.modelCode,
      machineTypeId: model.machineTypeId,
      machineTypeName: machineType.name,
      material,
      maxThicknessMm: capacity.maxThicknessMm,
      maxWidthMm: capacity.maxWidthMm,
      productHref: productHrefByMachineType[model.machineTypeId] ?? "/products/series/shearing-machines",
      thicknessSurplus: capacity.maxThicknessMm - input.requiredThicknessMm,
      widthSurplus: capacity.maxWidthMm - input.requiredCuttingLengthMm,
      familyOrder: machineTypeOrder.get(model.machineTypeId) ?? Number.MAX_SAFE_INTEGER,
    }];
  }).sort((left, right) =>
    left.thicknessSurplus - right.thicknessSurplus
    || left.widthSurplus - right.widthSurplus
    || left.familyOrder - right.familyOrder
    || left.modelCode.localeCompare(right.modelCode),
  );

  const recommended = eligible[0];
  if (!recommended) return null;
  const alternative = eligible.find((candidate) => candidate.machineTypeId !== recommended.machineTypeId)
    ?? eligible[1]
    ?? null;
  return {
    recommended,
    alternative,
    sameCuttingCapacity: Boolean(alternative
      && alternative.maxThicknessMm === recommended.maxThicknessMm
      && alternative.maxWidthMm === recommended.maxWidthMm),
  };
}
