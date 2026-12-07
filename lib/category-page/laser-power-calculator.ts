import type {
  CategoryShearingSelectorContent,
  LaserPowerCalculatorContent,
} from "@/lib/category-page/types";
import { DEFAULT_SHEARING_SELECTOR_CONTENT } from "@/lib/category-page/shearing-selector";

export const DEFAULT_LASER_POWER_CALCULATOR_CONTENT: LaserPowerCalculatorContent = {
  inputTitle: "CUTTING REQUIREMENTS",
  inputDescription: "Select the material, thickness, assist gas and production priority.",
  resultsTitle: "CALCULATION RESULT",
  materialLabel: "01 / Cutting Material",
  thicknessLabel: "02 / Material Thickness (mm)",
  assistGasLabel: "03 / Assist Gas",
  performanceLabel: "04 / Performance Priority",
  calculateLabel: "CALCULATE LASER POWER",
  resetLabel: "RESET",
  recommendedPowerLabel: "RECOMMENDED LASER POWER",
  cuttingSpeedLabel: "Cutting Speed",
  gasPressureLabel: "Gas Pressure",
  nozzleLabel: "Nozzle",
  focusPositionLabel: "Focus Position",
  cuttingHeightLabel: "Cutting Height",
  dataUnavailableLabel: "Data unavailable",
  referenceOnlyLabel: "Reference power only. Performance priority is not applied without a matching verified process record. Exact cutting parameters require verified material, gas and hardware data.",
  unsupportedLabel: "No supported reference is available for this combination. Contact ZYRON engineering for a verified cutting trial.",
  disclaimer: "Preliminary power reference only. Final cutting capability depends on material grade, laser source, cutting head, assist gas, optics, machine condition and verified process testing.",
  availablePowersKw: [1.5, 2, 3, 6, 12, 20, 30, 40, 60, 80],
  materials: [
    { id: "mild-steel", name: "Mild Steel", enabled: true, allowedGases: ["oxygen", "nitrogen", "air"] },
    { id: "stainless-steel", name: "Stainless Steel", enabled: true, allowedGases: ["nitrogen", "air"] },
    { id: "aluminum", name: "Aluminum", enabled: true, allowedGases: ["nitrogen", "air"] },
    { id: "brass", name: "Brass", enabled: true, allowedGases: ["nitrogen", "air"] },
  ],
  referenceTable: [
    { laserPowerKw: 1.5, maxThicknessByMaterial: { "mild-steel": 3, "stainless-steel": 3, aluminum: 2, brass: 1 } },
    { laserPowerKw: 2, maxThicknessByMaterial: { "mild-steel": 4, "stainless-steel": 4, aluminum: 3, brass: 2 } },
    { laserPowerKw: 3, maxThicknessByMaterial: { "mild-steel": 6, "stainless-steel": 6, aluminum: 4, brass: 4 } },
    { laserPowerKw: 6, maxThicknessByMaterial: { "mild-steel": 10, "stainless-steel": 10, aluminum: 6, brass: 6 } },
    { laserPowerKw: 12, maxThicknessByMaterial: { "mild-steel": 16, "stainless-steel": 16, aluminum: 10, brass: 8 } },
    { laserPowerKw: 20, maxThicknessByMaterial: { "mild-steel": 30, "stainless-steel": 30, aluminum: 18, brass: 14 } },
    { laserPowerKw: 30, maxThicknessByMaterial: { "mild-steel": 40, "stainless-steel": 40, aluminum: 25, brass: 18 } },
    { laserPowerKw: 40, maxThicknessByMaterial: { "mild-steel": 50, "stainless-steel": 50, aluminum: 30, brass: 25 } },
    { laserPowerKw: 60, maxThicknessByMaterial: { "mild-steel": 60, "stainless-steel": 60, aluminum: 40, brass: 30 } },
    { laserPowerKw: 80, maxThicknessByMaterial: { "mild-steel": 70, "stainless-steel": 70, aluminum: 50, brass: 35 } },
  ],
  processRecords: [],
  defaultMaterial: "mild-steel",
  defaultThicknessMm: 6,
  defaultAssistGas: "oxygen",
  defaultPerformance: "balanced",
  activeLaserSource: null,
  activeCuttingHead: null,
  activeNozzleType: null,
  referenceSourceName: "HARSLE Laser Cutting Power Calculator — published thickness reference chart",
  referenceSourceUrl: "https://www.harsle.com/laser-cutting-power-calculator/",
  referenceLastReviewedAt: "2026-12-07",
};

export const DEFAULT_LASER_POWER_SELECTOR_CONTENT: CategoryShearingSelectorContent = {
  ...DEFAULT_SHEARING_SELECTOR_CONTENT,
  layout: "LASER_POWER_CALCULATOR",
  navigationLabel: "Smart Machine Selector",
  eyebrow: "SMART MACHINE SELECTOR",
  title: "Fiber Laser Cutting Power Calculator",
  description: "Estimate a preliminary fiber laser power from published material-thickness references, then display exact process parameters only when a matching ZYRON-verified process record is available.",
  laserCalculator: DEFAULT_LASER_POWER_CALCULATOR_CONTENT,
  quoteHref: "/contact?category=laser-cutting-machines",
  noMatchCtaHref: "/contact?category=laser-cutting-machines",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function upgradeLaserPowerSelectorContent(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  if (raw.layout === "LASER_POWER_CALCULATOR" && isRecord(raw.laserCalculator)) return raw;
  const isLaserSelector = raw.anchorId === "machine-selector"
    && raw.eyebrow === "SMART MACHINE SELECTOR"
    && typeof raw.title === "string"
    && raw.title.toLowerCase().includes("laser");
  return isLaserSelector ? {
    ...raw,
    layout: "LASER_POWER_CALCULATOR",
    navigationLabel: DEFAULT_LASER_POWER_SELECTOR_CONTENT.navigationLabel,
    title: DEFAULT_LASER_POWER_SELECTOR_CONTENT.title,
    description: DEFAULT_LASER_POWER_SELECTOR_CONTENT.description,
    laserCalculator: DEFAULT_LASER_POWER_CALCULATOR_CONTENT,
  } : raw;
}
