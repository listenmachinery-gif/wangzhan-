import { formatNumber, modelKey } from "./qc11k";
import type { ProductDetailPageContent } from "./schema";

export const WC67K_SLUG = "torsion-bar-cnc-press-brake";
export const WC67Y_SLUG = "nc-hydraulic-press-brake";
export const WC67Y_NAME = "NC Hydraulic Press Brake";
export const WC67Y_REVIEW = "Worktable length is an initial check. Confirm the usable tool length, bending force and clearance for the part, especially when a flange must pass between the columns.";
export const WC67K_NAME = "Torsion Bar CNC Press Brake";
export const WORKTABLE_DEFAULT_MODEL = "100T/3200";
export const WORKTABLE_COMPARE_MODEL = "125T/3200";
export const WC67K_REVIEW = "Table length is a first check. Confirm the usable tool length, required force and part clearance for your material, die opening and bend sequence.";

const columns = [
  ["model_type", "Model Type"],
  ["nominal_force", "Nominal Force (kN)"],
  ["worktable_length", "Worktable Length (mm)"],
  ["distance_between_uprights", "Distance Between Uprights (mm)"],
  ["throat_depth", "Throat Depth (mm)"],
  ["ram_stroke", "Ram Stroke (mm)"],
  ["max_opening_height", "Max. Opening Height (mm)"],
  ["main_motor_power", "Main Motor Power (kW)"],
  ["overall_dimensionsl_x_w_x_h", "Overall Dimensions L × W × H (mm)"],
] as const;

const comparisonLabels = ["Model ID", "Nominal force (kN)", "Table length (mm)", "Upright gap (mm)", "Throat depth (mm)", "Ram stroke (mm)", "Max. opening (mm)", "Motor (kW)", "L × W × H (mm)"];
export function worktableHeaders(nc: boolean) {
  return columns.map(([key, header]) => {
    if (nc && key === "model_type") return "Model";
    if (nc && key === "distance_between_uprights") return "Distance Between Columns (mm)";
    return header;
  });
}
export function worktableComparisonHeaders(nc: boolean) {
  return nc ? comparisonLabels.map((label) => label === "Upright gap (mm)" ? "Column gap (mm)" : label) : comparisonLabels;
}

type ColumnKey = typeof columns[number][0];
export type WorktableBrakeModel = {
  worktableBrake: true;
  nc: boolean;
  key: string;
  name: string;
  force: number;
  bendingWidth: number;
  values: Record<ColumnKey, string>;
};

export function isWorktableBrakeModel<T extends object>(model: T): model is T & WorktableBrakeModel {
  return "worktableBrake" in model && model.worktableBrake === true;
}

export function worktableModels(specs: ProductDetailPageContent["sections"]["technical-specifications"], nc: boolean): WorktableBrakeModel[] {
  const catalog = new Map<string, WorktableBrakeModel>();
  for (const { cells } of specs.rows) {
    // WC67Y stores its own model and column-gap fields in the CMS.
    const row = nc ? { ...cells, model_type: cells.model, distance_between_uprights: cells.distance_between_columns } : cells;
    const values = Object.fromEntries(columns.map(([key]) => [key, row[key]?.trim() ?? ""])) as WorktableBrakeModel["values"];
    const force = parseBendDimension(values.nominal_force);
    const tableLength = parseBendDimension(values.worktable_length);
    if (!values.model_type || force === null || tableLength === null) continue;
    const key = modelKey(force, tableLength);
    if (!catalog.has(key)) catalog.set(key, { worktableBrake: true, nc, key, name: values.model_type, force, bendingWidth: tableLength, values });
  }
  return [...catalog.values()];
}

export function parseBendDimension(input: string) {
  const value = input.trim();
  if (!/^(?:\d+(?:\.\d*)?|\.\d+|\d{1,3}(?:,\d{3})+(?:\.\d+)?)$/.test(value)) return null;
  const number = Number(value.replaceAll(",", ""));
  return Number.isFinite(number) && number > 0 ? number : null;
}

function formatSpec(value: string) {
  return value.replace(/\d[\d,]*(?:\.\d+)?/g, (token) => formatNumber(Number(token.replaceAll(",", ""))))
    .replace(/\s+[xX×]\s+/g, " × ");
}

export function worktableValues(model: WorktableBrakeModel, formatted = true) {
  return columns.map(([key]) => formatted && key !== "model_type" ? formatSpec(model.values[key]) : model.values[key]);
}

export function worktableCsv(models: WorktableBrakeModel[], nc: boolean) {
  return "\uFEFF" + [worktableHeaders(nc), ...models.map((model) => worktableValues(model, false))]
    .map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\r\n");
}

export function worktableSummary(model: WorktableBrakeModel) {
  const value = (key: ColumnKey, unit?: string) => model.values[key] ? [formatSpec(model.values[key]), unit].filter(Boolean).join(" ") : "Confirm with ZYRON";
  return [
    ["Nominal force", value("nominal_force", "kN")],
    ["Worktable length", value("worktable_length", "mm")],
    [model.nc ? "Between columns" : "Between uprights", value("distance_between_uprights", "mm")],
    ["Throat depth", value("throat_depth", "mm")],
    ["Ram stroke", value("ram_stroke", "mm")],
    ["Max. opening height", value("max_opening_height", "mm")],
    ["Motor power", value("main_motor_power", "kW")],
    ["L × W × H (mm)", value("overall_dimensionsl_x_w_x_h")],
  ];
}
