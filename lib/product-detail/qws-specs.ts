import { formatNumber, modelKey } from "./qc11k";
import { parseBendDimension } from "./worktable-brake-specs";
import type { ProductDetailPageContent } from "./schema";

export const QWS_SLUG = "pneumatic-sheet-metal-folding-machine";
export const QWS_NAME = "Pneumatic Sheet Metal Folding Machine";

const fields = ["model", "minimum_bending_angle", "bending_thickness", "bending_width", "weight", "overall_dimensions"] as const;
export type FolderSpecifications = ProductDetailPageContent["sections"]["technical-specifications"];

export type RangedFolderModel = {
  folderFamily: "QWS" | "WS";
  key: string;
  name: string;
  minimumThickness: number;
  thickness: number;
  length: number;
  values: string[];
};

export const qwsComparisonHeaders = ["Model ID", "Sheet thickness (mm)", "Folding width (mm)", "Min. bending angle (°)", "Weight (kg)", "L × W × H (mm)"];

export function qwsHeaders(specs: FolderSpecifications) {
  return fields.map((key) => specs.columns.find((column) => column.key === key)?.label ?? key);
}

export function qwsModels(specs: Pick<FolderSpecifications, "rows">) {
  return rangedFolderModels(specs, "QWS", fields, 2, 3);
}

export function rangedFolderModels(
  specs: Pick<FolderSpecifications, "rows">,
  folderFamily: RangedFolderModel["folderFamily"],
  fieldKeys: readonly string[],
  thicknessIndex: number,
  lengthIndex: number,
  normalizeName = (value: string) => value,
) {
  const models = new Map<string, RangedFolderModel>();
  for (const { cells } of specs.rows) {
    const values = fieldKeys.map((field) => cells[field] ?? "");
    const name = normalizeName(values[0]);
    values[0] = name;
    const range = values[thicknessIndex];
    const width = values[lengthIndex];
    const [from, to = from] = range.replace(/\s*mm$/i, "").trim().split(/\s*[-–]\s*/);
    const minimumThickness = parseBendDimension(from);
    const thickness = parseBendDimension(to);
    const length = parseBendDimension(width.replace(/\s*mm$/i, ""));
    if (!name || minimumThickness === null || thickness === null || length === null || minimumThickness > thickness) continue;
    const key = modelKey(thickness, length);
    if (!models.has(key)) models.set(key, { folderFamily, key, name, minimumThickness, thickness, length, values });
  }
  return [...models.values()].sort((a, b) => a.length - b.length);
}

export function isRangedFolderModel<T extends object>(model: T): model is T & RangedFolderModel {
  return "folderFamily" in model && (model.folderFamily === "QWS" || model.folderFamily === "WS");
}

export function rangedFolderFits(model: RangedFolderModel, thickness: number, length: number) {
  return thickness >= model.minimumThickness && thickness <= model.thickness && length > 0 && length <= model.length;
}

export function findRangedFolderFit(models: RangedFolderModel[], thickness: number, length: number) {
  return models.reduce<RangedFolderModel | null>((best, model) =>
    rangedFolderFits(model, thickness, length) && (!best || model.length < best.length) ? model : best, null);
}

export function formatFolderThickness(min: number, max: number) {
  return min === max ? formatNumber(max) : `${formatNumber(min)}–${formatNumber(max)}`;
}

function formatValue(value: string) {
  return value.replace(/\s*(?:mm|kg|deg|°)$/i, "").trim()
    .replace(/\d[\d,]*(?:\.\d+)?/g, (number) => formatNumber(Number(number.replaceAll(",", ""))))
    .replace(/\s+[xX×]\s+/g, " × ").replace(/\s*-\s*/g, "–");
}

export function rangedFolderComparisonValues(model: RangedFolderModel) {
  const [name, angle, third, fourth, fifth, dimensions] = model.values;
  const [thickness, width, weight] = model.folderFamily === "WS" ? [fourth, fifth, third] : [third, fourth, fifth];
  return [name, ...[thickness, width, angle, weight, dimensions].map(formatValue)];
}

export function rangedFolderSummary(model: RangedFolderModel) {
  const labels = ["Sheet thickness", model.folderFamily === "WS" ? "Fold length" : "Folding width", "Min. bending angle", "Machine weight", "L × W × H (mm)"];
  const units = [" mm", " mm", "°", " kg", ""];
  const values = rangedFolderComparisonValues(model).slice(1);
  return labels.map((label, index) => [label, values[index] ? values[index] + units[index] : "Confirm with ZYRON"]);
}

export function rangedFolderOverallLength(model: RangedFolderModel) {
  const first = formatValue(model.values[5]).split(" × ")[0];
  return first ? first + " mm" : "–";
}
