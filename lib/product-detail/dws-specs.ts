import { formatNumber, modelKey } from "./qc11k";
import type { ProductDetailPageContent } from "./schema";
import { parseBendDimension } from "./worktable-brake-specs";

export const DWS_SLUG = "electric-sheet-metal-folding-machine";
export const DWS_NAME = "Electric Sheet Metal Folding Machine";

export const dwsFields = [
  "machine_model", "foldable_sheet_thickness", "foldable_sheet_width", "minimum_bending_angle",
  "main_auxiliary_motor_power", "machine_weight", "overall_dimensions",
] as const;

export const dwsComparisonHeaders = ["Model ID", "Sheet thickness (mm)", "Folding width (mm)", "Min. bending angle (°)", "Main motor (kW)", "Aux. motor (kW)", "Weight (kg)", "L × W × H (mm)"];

export type DwsModel = {
  dws: true;
  key: string;
  name: string;
  thickness: number;
  length: number;
  values: string[];
};

type SpecificationSection = ProductDetailPageContent["sections"]["technical-specifications"];

export function dwsHeaders(specs: SpecificationSection) {
  return dwsFields.map((key) => {
    const column = specs.columns.find((column) => column.key === key);
    return column ? column.label + (column.unit ? ` (${column.unit})` : "") : key;
  });
}

export function dwsModels(specs: SpecificationSection): DwsModel[] {
  const models = new Map<string, DwsModel>();
  for (const { cells } of specs.rows) {
    const values = dwsFields.map((field) => cells[field]?.trim() ?? "");
    const [name, rawThickness, rawLength] = values;
    const thickness = parseBendDimension(rawThickness);
    const length = parseBendDimension(rawLength);
    if (!name || thickness === null || length === null) continue;
    const key = modelKey(thickness, length);
    if (!models.has(key)) models.set(key, { dws: true, key, name, thickness, length, values });
  }
  return [...models.values()];
}

export function isDwsModel<T extends object>(model: T): model is T & DwsModel {
  return "dws" in model && model.dws === true;
}

export function findDwsFit(models: DwsModel[], thickness: number, length: number) {
  return models.filter((row) => row.thickness >= thickness && row.length >= length)
    .sort((left, right) => left.length - right.length)[0] ?? null;
}

const formatSpec = (value: string) => value.replace(/\d[\d,]*(?:\.\d+)?/g, (part) => formatNumber(Number(part.replaceAll(",", "")))).replace(/\s+[xX×]\s+/g, " × ");

export function dwsValues(model: DwsModel) {
  return model.values.map((value, index) => index === 0 ? value : formatSpec(value));
}

export function dwsComparisonValues(model: DwsModel) {
  const [name, thickness, length, angle, power, weight, dimensions] = dwsValues(model);
  const [main, auxiliary = ""] = power.split("/").map((value) => value.trim());
  return [name, thickness, length, angle, main, auxiliary, weight, dimensions];
}

export function dwsSummary(model: DwsModel) {
  const values = dwsComparisonValues(model).slice(1);
  const labels = ["Sheet thickness", "Folding width", "Min. bending angle", "Main motor", "Auxiliary motor", "Machine weight", "L × W × H (mm)"];
  const units = [" mm", " mm", "°", " kW", " kW", " kg", ""];
  return labels.map((label, index) => [label, values[index] ? values[index] + units[index] : "Confirm with ZYRON"]);
}

export function dwsCsv(models: DwsModel[], headers: string[]) {
  return "\uFEFF" + [headers, ...models.map(({ values }) => values)]
    .map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\r\n");
}
