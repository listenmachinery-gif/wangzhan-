import copy from "./qc12y-copy.json";
import { dimensionText, formatNumber, modelKey, modelName, type Qc11kModel, type Qc11kStory } from "./qc11k";
import type { ProductDetailPageContent } from "./schema";

export const QC12Y_SLUG = "hydraulic-swing-beam-shear";
export const QC12Y_NAME = "Hydraulic Swing Beam Shear";
export const QC12Y_TITLE = "QC12Y Hydraulic Swing Beam Shearing Machine | ZYRON";
export const QC12Y_REVIEW = "Engineering review";
export const qc12yHeaders = ["Model (mm)", "Listed thickness (mm)", "Cutting length (mm)", "Cutting angle", "Backgauge range (mm)", "Strokes/min", "Motor power (kW)", "L × W × H (mm)", "Engineering review for length"];
export type Qc12yModel = Omit<Qc11kModel, "stroke"> & { gaugeRange: string; strokeRate: number };
export type PremiumShearModel = Qc11kModel | Qc12yModel;

type Specs = ProductDetailPageContent["sections"]["technical-specifications"];

const positive = (value: string | undefined) => {
  const number = Number(value?.replaceAll(",", ""));
  return Number.isFinite(number) && number > 0 ? number : null;
};

export function qc12yModels(specs: Specs, { singleBackgaugeDistance = false } = {}): Qc12yModel[] {
  const models = new Map<string, Qc12yModel>();
  for (const { cells } of specs.rows) {
    const thickness = positive(cells.cuttingthickness);
    const length = positive(cells.cuttingwidth);
    const power = positive(cells.main_motorpower);
    const strokeRate = positive(cells.cuttingtimes);
    const angle = cells.cuttingangle?.trim().replace(/\s*deg\s*/gi, "°").replace(/\s*min\s*/gi, "′").replaceAll("'", "′");
    const range = cells.backgaugetravel?.trim().match(/^(\d+)\s*[-–]\s*(\d+)$/);
    const gaugeRange = singleBackgaugeDistance ? positive(cells.backgaugetravel)?.toString() : range && Number(range[1]) < Number(range[2]) ? `${range[1]}–${range[2]}` : null;
    if (thickness === null || length === null || power === null || strokeRate === null || !angle || !gaugeRange) continue;
    const dims = cells.overall_dimensionsl_x_w_x_h?.split(/\s*[x×]\s*/i).map(positive);
    const dimensions: Qc12yModel["dimensions"] = dims?.length === 3 && dims[0] && dims[0] >= length && dims[1] && dims[2] ? [dims[0], dims[1], dims[2]] : null;
    const key = modelKey(thickness, length);
    if (!models.has(key)) models.set(key, { key, thickness, length, power, strokeRate, angle, gaugeRange, dimensions });
  }
  return [...models.values()].sort((a, b) => a.thickness - b.thickness || a.length - b.length);
}

export const needsEngineeringReview = (model: PremiumShearModel) => "strokeRate" in model && !("electric" in model) && model.length > 6000;

export function qc12yValues(model: Qc12yModel, formatted = true) {
  const num = (value: number) => formatted ? formatNumber(value) : String(value);
  const range = formatted ? model.gaugeRange.split("–").map((value) => num(Number(value))).join("–") : model.gaugeRange;
  return [modelName(model), num(model.thickness), num(model.length), model.angle, range, num(model.strokeRate), num(model.power), dimensionText(model, formatted), needsEngineeringReview(model) ? QC12Y_REVIEW : ""];
}

export function qc12yCsv(models: Qc12yModel[]) {
  return "\uFEFF" + [qc12yHeaders, ...models.map((model) => qc12yValues(model, false))]
    .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
}

export function qc12yDescription(count: number) {
  return `Compare ${count ? `${count} ` : ""}ZYRON QC12Y hydraulic swing beam shear models by thickness, cutting length, stroke rate and backgauge range. Choose options and request a quote.`;
}

export function qc12yPageData(content: ProductDetailPageContent) {
  const sections = content.sections;
  const assets = (stories: (Qc11kStory & { cmsId: string })[], items: { id: string; image: string; alt?: string; imageAlt?: string }[]) => stories.map(({ cmsId, ...story }) => {
    const item = items.find(({ id }) => id === cmsId);
    return item?.image && item.image !== story.src ? { ...story, src: item.image, alt: item.alt || item.imageAlt || story.alt } : story;
  });
  const views = copy.hero.map((image, index) => {
    const entry = index === 0 ? { src: content.hero.image, alt: content.hero.imageAlt } : sections.overview.image;
    return entry.src && entry.src !== image.src ? { ...image, src: entry.src, alt: entry.alt || image.alt } : image;
  });
  return {
    models: qc12yModels(sections["technical-specifications"]),
    views,
    engineering: assets(copy.engineering, sections["product-details"].items),
    materials: assets(copy.materials, sections["material-versatility"].items),
    options: assets(copy.options, sections["optional-configurations"].items),
    applications: assets(copy.applications, sections["industry-applications"].items),
  };
}

export function qc12yFaq(models: Qc12yModel[]) {
  const four = models.filter(({ length }) => length === 4000);
  const eight = models.filter(({ length }) => length === 8000);
  const thick = models.filter(({ thickness }) => thickness === 40);
  const a = models.find(({ key }) => key === "6x3200"), b = models.find(({ key }) => key === "8x3200");
  const answers = [
    four.length ? `ZYRON lists ${four.length} QC12Y models with a 4,000 mm cutting length. Their nominal thicknesses are ${four.map(({ thickness }) => thickness).join(", ")} mm. Confirm the material grade and tensile strength before choosing a model.` : "Ask ZYRON to review your 4 m cut and material grade.",
    a && b ? `At a 3,200 mm cutting length, the ZYRON ${modelName(a)} lists ${a.strokeRate} strokes/min, a ${a.power} kW motor, a ${a.gaugeRange} mm backgauge range and a ${a.angle} cutting angle. The ${modelName(b)} lists ${b.strokeRate} strokes/min, an ${b.power} kW motor, a ${b.gaugeRange} mm range and a ${b.angle} cutting angle.` : "Ask ZYRON for current specifications at a 3,200 mm cutting length.",
    eight.length ? `ZYRON lists ${eight.map(modelName).join(" and ")} for an 8,000 mm cut. These models require engineering review.${thick.length ? ` The 40 mm models are listed at ${thick.map(({ length }) => formatNumber(length)).join(" and ")} mm.` : ""}` : "An 8 m cut requires engineering review. Ask ZYRON to confirm the available models.",
  ];
  return copy.faq.map((item, index) => ({ ...item, description: answers[index] ?? item.description }));
}
