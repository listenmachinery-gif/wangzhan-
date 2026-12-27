import copy from "./qc11k-copy.json";
import type { ProductDetailPageContent } from "./schema";

export const QC11K_SLUG = "hydraulic-guillotine-shear";
export const QC11K_PATH = `/products/${QC11K_SLUG}`;
export const QC11K_SERIES_PATH = "/products/series/shearing-machines";
export const QC11K_NAME = "Hydraulic Guillotine Shear";
export const QC11K_TITLE = "QC11K Hydraulic Guillotine Shearing Machine | ZYRON";
export const DIMENSIONS_PENDING = "To be confirmed";
export const capacityNote = "Capacity depends on the material grade, tensile strength and cutting length.";
export const modelKey = (thickness: number, length: number) => `${thickness}x${length}`;
export const formatNumber = (value: number) => value.toLocaleString("en-US");

export type Qc11kModel = { key: string; thickness: number; length: number; angle: string; stroke: number; power: number; dimensions: [number, number, number] | null };
export type Qc11kImage = { key: string; src: string; alt: string; thumbnailSrc?: string };
export type Qc11kStory = Qc11kImage & { title: string; description: string };

type Specifications = ProductDetailPageContent["sections"]["technical-specifications"];

function positiveNumber(value: string | undefined) {
  const number = Number(value?.replaceAll(",", ""));
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function qc11kModels(specs: Specifications): Qc11kModel[] {
  const rows = new Map<string, Qc11kModel>();
  for (const { cells } of specs.rows) {
    const thickness = positiveNumber(cells.cutting_thickness);
    const length = positiveNumber(cells.cutting_length);
    const stroke = positiveNumber(cells.backgauge_stroke);
    const power = positiveNumber(cells.main_power);
    const angle = cells.angle_range?.trim().replace(/\s*[-–]\s*/g, "–").replace(/\s*deg(?:rees?)?\.?$/i, "°");
    if (thickness === null || length === null || stroke === null || power === null || !angle) continue;
    const key = modelKey(thickness, length);
    const l = positiveNumber(cells.overall_length), w = positiveNumber(cells.overall_width), h = positiveNumber(cells.overall_height);
    const dimensions: Qc11kModel["dimensions"] = l !== null && l >= length && w !== null && h !== null ? [l, w, h] : null;
    if (!rows.has(key)) rows.set(key, { key, thickness, length, stroke, power, angle, dimensions });
  }
  return [...rows.values()].sort((a, b) => a.thickness - b.thickness || a.length - b.length);
}

export const modelName = (model: Pick<Qc11kModel, "thickness" | "length">) => `${model.thickness} × ${model.length}`;
export const dimensionText = (model: Pick<Qc11kModel, "dimensions">, formatted = true) => model.dimensions?.map((number) => formatted ? formatNumber(number) : number).join(" × ") ?? DIMENSIONS_PENDING;

export const specHeaders = ["Model (mm)", "Listed thickness (mm)", "Cutting length (mm)", "Rake angle", "Backgauge stroke (mm)", "Motor power (kW)", "L × W × H (mm)"];
export function specValues(model: Qc11kModel, formatted = true) {
  const num = (value: number) => formatted ? formatNumber(value) : String(value);
  return [modelName(model), num(model.thickness), num(model.length), model.angle, num(model.stroke), num(model.power), dimensionText(model, formatted)];
}

export function specificationCsv(headers: string[], values: string[][]) {
  return "\uFEFF" + [headers, ...values].map((row) =>
    row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
}

export function qc11kCsv(models: Qc11kModel[]) {
  return "\uFEFF" + [specHeaders, ...models.map((model) => specValues(model, false))]
    .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
}

export function defaultComparison(models: Pick<Qc11kModel, "key" | "length" | "thickness">[], selected: Pick<Qc11kModel, "key" | "length" | "thickness">): [string, string] {
  const alternative = models.filter((model) => model.key !== selected.key)
    .sort((a, b) => Math.abs(a.length - selected.length) - Math.abs(b.length - selected.length)
      || Math.abs(a.thickness - selected.thickness) - Math.abs(b.thickness - selected.thickness))[0];
  if (!alternative) return [selected.key, selected.key];
  return alternative.thickness <= selected.thickness ? [alternative.key, selected.key] : [selected.key, alternative.key];
}

export function findShearFit<T extends Pick<Qc11kModel, "thickness" | "length">>(models: T[], thickness: number, width: number) {
  if (!Number.isFinite(thickness) || !Number.isFinite(width) || thickness <= 0 || width <= 0) return null;
  return models.reduce<T | null>((best, model) =>
    model.thickness >= thickness && model.length >= width && (!best || model.length < best.length)
      ? model : best, null);
}

export function parseShearDimension(value: string, allowGrouping = false) {
  const raw = value.trim();
  const decimal = allowGrouping && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw) ? raw.replaceAll(",", "") : raw.replace(",", ".");
  const number = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(decimal) ? Number(decimal) : NaN;
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function quoteRequirement(requirement: string, model: string | null, options: string[], request?: { thickness: number; length: number }, family = "QC11K", engineeringReview = false, alternativeBackgauges = false, smallShear = false, outsideRating = false) {
  const brake = family === "WE67K" || family === "WC67K" || family === "WC67Y";
  const folder = family === "HWS" || family === "DWS" || family === "QWS" || family === "WS";
  const summary = [
    folder && model ? `Model for review: ${model}` : brake && model ? `Model for review: ${family} ${model}` : model ? `Model for review: ${family} ${model} mm` : request && !smallShear && !brake && !folder ? `Capacity review requested: ${request.thickness} mm plate over a ${formatNumber(request.length)} mm cut` : null,
    brake && request ? `Required bending force: ${request.thickness} kN. Longest bend: ${request.length} mm.` : null,
    folder && request ? `Sheet thickness: ${request.thickness} mm. Longest continuous fold: ${request.length} mm.` : null,
    smallShear && request ? `Required cut: ${request.thickness} mm sheet × ${formatNumber(request.length)} mm width` : null,
    outsideRating ? ((family === "QWS" || family === "WS") ? "The requested thickness or fold length is outside the selected model’s listed rating. Review an alternative." : folder ? "The required thickness or fold length exceeds the selected model’s listed rating. Review an alternative." : brake ? "The selected model is below the requested bending force or length. Review an alternative." : "Requested cut exceeds the selected model’s listed rating. Review an alternative.") : null,
    engineeringReview ? "Engineering review required for cutting lengths over 6,000 mm." : null,
    options.length ? `${folder ? "Drawing review items" : "Options for compatibility review"}: ${options.join("; ")}` : null,
    alternativeBackgauges ? "Review the manual and servo backgauges as alternative configurations." : null,
  ].filter(Boolean);
  return summary.length ? `${summary.join("\n")}\n\n${requirement}` : requirement;
}

export function qc11kDescription(count: number) {
  return `Compare ${count ? `${count} ` : ""}ZYRON QC11K hydraulic guillotine shear models by plate thickness, cutting length and backgauge stroke. Check material capacity and request a quote.`;
}

export function qc11kPageData(content: ProductDetailPageContent) {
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
    models: qc11kModels(sections["technical-specifications"]),
    views,
    engineering: assets(copy.engineering, sections["product-details"].items),
    materials: assets(copy.materials, sections["material-versatility"].items),
    options: assets(copy.options, sections["optional-configurations"].items),
    applications: assets(copy.applications, sections["industry-applications"].items),
  };
}

export function qc11kFaq(models: Qc11kModel[]) {
  const lookup = (key: string) => models.find((model) => model.key === key);
  const fourMetres = models.filter((model) => model.length === 4000);
  const a = lookup("10x4000"), b = lookup("12x4000");
  const thick = lookup("40x2500"), long = lookup("12x10000");
  const answers = [
    fourMetres.length ? `At a 4,000 mm cutting length, ZYRON lists QC11K models with these plate thicknesses: ${fourMetres.map((model) => model.thickness).join(", ")} mm. Confirm the steel grade and tensile strength before selecting a model.` : "Request a capacity review for a 4,000 mm cut with your plate grade and tensile strength.",
    a && b ? `The ZYRON QC11K-10×4000 lists ${formatNumber(a.stroke)} mm of backgauge travel, a ${a.power} kW motor and a ${a.angle} rake angle. The QC11K-12×4000 lists ${formatNumber(b.stroke)} mm of travel, a ${b.power} kW motor and a ${b.angle} rake angle.` : "Ask ZYRON for the current model comparison at a 4,000 mm cutting length.",
    lookup("40x10000") ? "The current table lists this size pair. Confirm material grade and tensile strength with ZYRON before specifying it." : `No current ZYRON QC11K model lists that combination.${thick && long ? " The 40 × 2500 pairs 40 mm with 2,500 mm. The 12 × 10000 pairs 12 mm with 10,000 mm." : ""} Confirm the material strength before ordering.`,
    b?.dimensions ? `The ZYRON QC11K-12×4000 measures ${dimensionText(b)} mm (length × width × height). Request a layout that also allows room for feeding, discharge and service access.` : "Confirm machine dimensions and installation clearances with ZYRON before planning your layout.",
  ];
  return copy.faq.map((item, index) => ({ title: item.title, description: answers[index] ?? item.description }));
}
