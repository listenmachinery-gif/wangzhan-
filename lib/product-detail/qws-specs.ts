import { formatNumber, modelKey } from "./qc11k";
import { parseBendDimension } from "./worktable-brake-specs";
import type { ProductDetailPageContent } from "./schema";

export const QWS_SLUG = "pneumatic-sheet-metal-folding-machine";
export const QWS_NAME = "Pneumatic Sheet Metal Folding Machine";

const fields = ["model", "minimum_bending_angle", "bending_thickness", "bending_width", "weight", "overall_dimensions"] as const;
type Specifications = ProductDetailPageContent["sections"]["technical-specifications"];

export type QwsModel = {
  qws: true;
  key: string;
  name: string;
  minimumThickness: number;
  thickness: number;
  length: number;
  values: string[];
};

export const qwsComparisonHeaders = ["Model ID", "Sheet thickness (mm)", "Folding width (mm)", "Min. bending angle (°)", "Weight (kg)", "L × W × H (mm)"];

export function qwsHeaders(specs: Specifications) {
  return fields.map((key) => specs.columns.find((column) => column.key === key)?.label ?? key);
}

export function qwsModels(specs: Pick<Specifications, "rows">) {
  const models = new Map<string, QwsModel>();
  for (const { cells } of specs.rows) {
    const values = fields.map((field) => cells[field] ?? "");
    const [name, , range, width] = values;
    const [from, to = from] = range.replace(/\s*mm$/i, "").trim().split(/\s*[-–]\s*/);
    const minimumThickness = parseBendDimension(from);
    const thickness = parseBendDimension(to);
    const length = parseBendDimension(width.replace(/\s*mm$/i, ""));
    if (!name || minimumThickness === null || thickness === null || length === null || minimumThickness > thickness) continue;
    const key = modelKey(thickness, length);
    if (!models.has(key)) models.set(key, { qws: true, key, name, minimumThickness, thickness, length, values });
  }
  return [...models.values()].sort((a, b) => a.length - b.length);
}

export function isQwsModel<T extends object>(model: T): model is T & QwsModel {
  return "qws" in model && model.qws === true;
}

export function qwsFits(model: QwsModel, thickness: number, length: number) {
  return thickness >= model.minimumThickness && thickness <= model.thickness && length > 0 && length <= model.length;
}

export function findQwsFit(models: QwsModel[], thickness: number, length: number) {
  return models.reduce<QwsModel | null>((best, model) =>
    qwsFits(model, thickness, length) && (!best || model.length < best.length) ? model : best, null);
}

export function qwsRange(min: number, max: number) {
  return min === max ? formatNumber(max) : `${formatNumber(min)}–${formatNumber(max)}`;
}

function formatValue(value: string) {
  return value.replace(/\s*(?:mm|kg|deg|°)$/i, "").trim()
    .replace(/\d[\d,]*(?:\.\d+)?/g, (number) => formatNumber(Number(number.replaceAll(",", ""))))
    .replace(/\s+[xX×]\s+/g, " × ").replace(/\s*-\s*/g, "–");
}

export function qwsComparisonValues(model: QwsModel) {
  const [name, angle, thickness, width, weight, dimensions] = model.values;
  return [name, ...[thickness, width, angle, weight, dimensions].map(formatValue)];
}

export function qwsSummary(model: QwsModel) {
  const labels = ["Sheet thickness", "Folding width", "Min. bending angle", "Machine weight", "L × W × H (mm)"];
  const units = [" mm", " mm", "°", " kg", ""];
  const values = qwsComparisonValues(model).slice(1);
  return labels.map((label, index) => [label, values[index] ? values[index] + units[index] : "Confirm with ZYRON"]);
}

export function qwsOverallLength(model: QwsModel) {
  const first = formatValue(model.values[5]).split(" × ")[0];
  return first ? first + " mm" : "–";
}
