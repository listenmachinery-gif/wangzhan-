import { z } from "zod";
import { zysContentSchema } from "./zys-schema";

export const ZYT_SLUG = "fiber-tube-laser-cutting-machine";
export const ZYT_MODELS = ["ZYT-6023", "ZYT-1223", "ZYT-1235", "ZYT-1285"] as const;
const positive = z.number().finite().positive();
const range = z.tuple([positive, positive]).refine(([min, max]) => min <= max);
const bound = z.object({ op: z.enum(["≤", "≥"]), value: positive });
const model = z.object({
  id: z.enum(ZYT_MODELS),
  roundDiameterMm: range,
  squareSideMm: range,
  xTravelMm: bound,
  yTravelMm: z.array(positive).min(1).max(2),
  zTravelMm: bound,
  slewingAccuracyMmPerM: bound,
  repeatPositioningAccuracyMmPerM: bound,
  maxRapidTraverseMPerMin: positive,
  maxNoLoadRotationRPerMin: positive,
});

export const zytContentSchema = zysContentSchema.omit({ models: true, power: true, specs: true }).extend({
  models: z.array(model).length(4).refine((models) => models.every(({ id }, i) => id === ZYT_MODELS[i])),
  parts: zysContentSchema.shape.parts.refine((parts) => parts.length === 6),
  architecture: zysContentSchema.shape.views.element,
  hotspots: z.array(z.object({ title: z.string().max(200), description: z.string().max(4000) })).length(3),
});

export type ZytContent = z.infer<typeof zytContentSchema>;
export type ZytModel = z.infer<typeof model>;
export const isZytModel = (model: object): model is ZytModel => "roundDiameterMm" in model;
export const zytRange = (range: readonly [number, number], round = false) => `${round ? "Ø" : ""}${range.join("–")} mm`;
export const zytTravel = (model: ZytModel) => model.yTravelMm.map((value) => value.toLocaleString("en-US")).join(" / ") + " mm";

export const zytSpecs = [
  { label: "Round tube outside diameter", value: (model: ZytModel) => zytRange(model.roundDiameterMm, true) },
  { label: "Square tube side length", value: (model: ZytModel) => zytRange(model.squareSideMm) },
  { label: "X-axis travel", value: (model: ZytModel) => formatBound(model.xTravelMm, "mm") },
  { label: "Y-axis travel", value: zytTravel },
  { label: "Z-axis travel", value: (model: ZytModel) => formatBound(model.zTravelMm, "mm") },
  { label: "Slewing accuracy", value: (model: ZytModel) => formatBound(model.slewingAccuracyMmPerM, "mm/m") },
  { label: "Repeat positioning accuracy", value: (model: ZytModel) => formatBound(model.repeatPositioningAccuracyMmPerM, "mm/m") },
  { label: "Max. rapid traverse speed", value: (model: ZytModel) => `${model.maxRapidTraverseMPerMin} m/min` },
  { label: "Max. no-load rotational speed", value: (model: ZytModel) => `${model.maxNoLoadRotationRPerMin} r/min` },
];

function formatBound(bound: { op: string; value: number }, unit: string) {
  return `${bound.op}${bound.value} ${unit}`;
}
