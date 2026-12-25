import copy from "./q11g-energy-copy.json";
import { qc12yModels, qc12yValues, type Qc12yModel } from "./qc12y";
import type { ProductDetailPageContent } from "./schema";

export const ENERGY_SHEAR_SLUG = "energy-saving-electric-shearing-machine";
export const ENERGY_SHEAR_NAME = "Energy-Saving Electric Shear";
export const ENERGY_SHEAR_TITLE = "Q11G Energy-Saving Electric Shearing Machine | ZYRON";
export const energySpecHeaders = ["Model ID", "Listed thickness (mm)", "Cutting width (mm)", "Cutting angle", "Backgauge travel (mm)", "Strokes/min", "Motor power (kW)", "L × W × H (mm)"];
export type EnergyShearModel = Qc12yModel & { electric: true; modelId: string };

export function isElectricModel(model: object): model is EnergyShearModel {
  return "electric" in model && model.electric === true;
}

export function energyShearModels(specs: ProductDetailPageContent["sections"]["technical-specifications"]): EnergyShearModel[] {
  const rows = specs.rows.map((row) => {
    const c = row.cells;
    return { ...row, cells: {
      cuttingthickness: c.max_shearing_thickness,
      cuttingwidth: c.max_shearing_width,
      cuttingangle: c.shearing_angle,
      backgaugetravel: c.backgauge_travel,
      cuttingtimes: c.shearing_frequency,
      main_motorpower: c.motor_power,
      overall_dimensionsl_x_w_x_h: c.overall_dimensions,
    } };
  });
  const ids = new Map(rows.map(({ cells }, i) => [`${Number((cells.cuttingthickness ?? "").replaceAll(",", ""))}x${Number((cells.cuttingwidth ?? "").replaceAll(",", ""))}`, specs.rows[i].cells.model?.replace(/\s*[x×]\s*/gi, " × ")]));
  return qc12yModels({ ...specs, rows }, { singleBackgaugeDistance: true }).map((model) => ({
    ...model, electric: true, modelId: ids.get(model.key) || `${model.thickness} × ${model.length}`,
  }));
}

export function energyValues(model: EnergyShearModel, formatted = true, includeFamily = false) {
  const values = qc12yValues(model, formatted).slice(0, 8);
  if (includeFamily) values[0] = model.modelId;
  return values;
}

export function energyCsv(models: EnergyShearModel[]) {
  return "\uFEFF" + [energySpecHeaders, ...models.map((model) => energyValues(model, false, true))]
    .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
}

export function energyDescription(count: number) {
  return `Compare ${count ? `${count} ` : ""}ZYRON Q11G energy-saving electric shear models by sheet thickness, cutting width and motor power. Review feeding options and request a quote.`;
}

export const energyCopy = copy;

export function energyComparisonPair(models: EnergyShearModel[], selected: EnergyShearModel): [string, string] | null {
  const has = (key: string) => models.some((item) => item.key === key);
  if (selected.thickness === 2 && has("2x2000") && has("2x2500")) return ["2x2000", "2x2500"];
  if ((selected.key === "4x2500" || selected.key === "3x2500") && has("3x2500") && has("4x2500")) return ["3x2500", "4x2500"];
  return null;
}
