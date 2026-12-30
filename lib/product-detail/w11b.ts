import { z } from "zod";
import defaults from "@/components/product-detail/w11b/content.json";

export const W11B_SLUG = "semi-automatic-three-roll-plate-rolling-machine";
const positive = z.number().positive().finite();
const media = z.object({
  src: z.string().regex(/^\/(?!\/)[^\s?#]+$/),
  title: z.string().min(1),
  alt: z.string().min(1),
  width: positive.int(),
  height: positive.int(),
  caption: z.string().optional(),
  body: z.string().optional(),
  heading: z.string().optional(),
  category: z.number().int().min(1).max(4).optional(),
});
const model = z.object({
  id: z.string(),
  model: z.string(),
  thickness: positive,
  width: positive,
  center: positive,
  minDiameter: positive,
  power: positive,
  gearbox: z.string().regex(/^\d+$/),
  upper: z.string().regex(/^\d+×\d+$/),
  lower: z.string().regex(/^\d+×\d+$/),
  dimensions: z.string().regex(/^\d+×\d+×\d+$/),
});
export const w11bSchema = z.object({
  spec: z
    .array(model)
    .length(10)
    .refine((rows) =>
      rows.every(
        (r, i) =>
          r.id === defaults.spec[i].id && r.model === defaults.spec[i].model,
      ),
    ),
  media: z.object({
    hero: z.array(media).length(2),
    detail: z.array(media.required({ heading: true, body: true })).length(5),
    work: z.array(media.required({ caption: true, category: true })).length(10),
    industry: z.array(media.required({ caption: true, body: true })).length(6),
  }),
  faq: z.array(z.tuple([z.string().min(1), z.string().min(1)])).length(8),
  copy: z.object({
    heading: z.string().min(1),
    eyebrow: z.string().min(1),
    intro: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
  }),
});
export type W11bContent = z.infer<typeof w11bSchema>;
export type W11bModel = W11bContent["spec"][number];
export const W11B_DEFAULT = w11bSchema.parse(defaults);
export const w11bColumns = defaults.columns as Array<
  [Exclude<keyof W11bModel, "id">, string]
>;
export const w11bName = (model?: W11bModel | null) =>
  model ? "W11B " + model.model : "Help me choose";
export const w11bMatches = (m: W11bModel, d?: readonly number[] | null) =>
  !d || (d[0] > 0 && d[0] <= m.thickness && d[1] > 0 && d[1] <= m.width);
export const w11bBelow = (
  m: W11bModel | null | undefined,
  d: readonly number[] | null,
) => Boolean(m && d && d[2] > 0 && d[2] < m.minDiameter);
export function seriesMetrics(spec: W11bModel[]) {
  const fmt = (n: number) => n.toLocaleString("en-US");
  const power = spec.map((m) => m.power);
  return {
    thickness: fmt(Math.max(...spec.map((m) => m.thickness))),
    width: fmt(Math.max(...spec.map((m) => m.width))),
    power: fmt(Math.min(...power)) + "–" + fmt(Math.max(...power)),
  };
}
