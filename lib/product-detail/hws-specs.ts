import { formatNumber, modelKey } from "./qc11k";
import type { ProductDetailPageContent } from "./schema";
import { parseBendDimension } from "./worktable-brake-specs";

export const HWS_SLUG = "hydraulic-sheet-metal-folding-machine";
export const HWS_NAME = "Hydraulic Sheet Metal Folding Machine";

const fields = ["model", "processing_plate_thickness", "maximum_folding_width", "motor_power", "machine_weight", "overall_dimensions"] as const;
export const hwsHeaders = ["Model", "Processing Plate Thickness (mm)", "Maximum Folding Width (mm)", "Motor Power (kW)", "Machine Weight (kg)", "Overall Dimensions (mm)"];
export const hwsComparisonHeaders = ["Model ID", "Sheet thickness (mm)", "Folding width (mm)", "Motor (kW)", "Weight (kg)", "L × W × H (mm)"];

export type HwsModel = {
  hws: true;
  name: string;
  key: string;
  thickness: number;
  length: number;
  values: string[];
};

export function isHwsModel<T extends object>(model: T): model is T & HwsModel {
  return "hws" in model && model.hws === true;
}

export function hwsModels(specs: ProductDetailPageContent["sections"]["technical-specifications"]): HwsModel[] {
  const models = new Map<string, HwsModel>();
  for (const { cells } of specs.rows) {
    const values = fields.map((field) => cells[field]?.trim() ?? "");
    const [name, rawThickness, rawLength] = values;
    const thickness = parseBendDimension(rawThickness.replace(/\s*mm$/i, ""));
    const length = parseBendDimension(rawLength.replace(/\s*mm$/i, ""));
    if (!name || thickness === null || length === null) continue;
    const key = modelKey(thickness, length);
    if (!models.has(key)) models.set(key, { hws: true, name, key, thickness, length, values });
  }
  return [...models.values()];
}

export function findHwsFit(models: HwsModel[], thickness: number, length: number) {
  return models.filter((row) => row.thickness >= thickness && row.length >= length)
    .sort((a, b) => a.thickness - b.thickness || a.length - b.length)[0] ?? null;
}

export function hwsValues(model: HwsModel, units = false) {
  return model.values.map((value, index) => {
    if (index === 0) return value;
    const trimmed = units && index < 5 ? value : value.replace(/\s*(mm|kW|kg)$/i, "");
    return trimmed.replace(/\d[\d,]*(?:\.\d+)?/g, (number) => formatNumber(Number(number.replaceAll(",", ""))))
      .replace(/\s+[xX×]\s+/g, " × ");
  });
}

export function hwsSummary(model: HwsModel) {
  return ["Sheet thickness", "Max. folding width", "Motor power", "Machine weight", "L × W × H (mm)"]
    .map((label, index) => [label, hwsValues(model, true)[index + 1]]);
}

export function hwsCsv(models: HwsModel[]) {
  return "\uFEFF" + [hwsHeaders, ...models.map(({ values }) => values)]
    .map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\r\n");
}
