import { z } from "zod";
import defaults from "@/components/product-detail/auto-roll/content.json";

export const AUTO_ROLL_SLUG =
  "fully-automatic-three-roll-plate-rolling-machine";
const positive = z.number().positive().finite();
const identifier = z.string().regex(/^\d+$/);
const diameter = z.union([positive, z.string().regex(/^\d+×\d+$/)]);
const model = z.object({
  id: z.string(),
  model: z.string(),
  thickness: positive,
  width: positive,
  upper: diameter,
  lower: diameter,
  center: positive,
  minDiameter: positive,
  mainPower: positive,
  mainGearbox: identifier,
  auxPower: positive,
  auxGearbox: identifier,
  dimensions: z.string().regex(/^\d+×\d+×\d+$/),
});
const media = z.object({
  src: z.string().regex(/^\/(?!\/)[^\s?#]+$/),
  filename: z.string().regex(/^[a-z0-9-]+\.webp$/),
  title: z.string().min(1),
  alt: z.string().min(1),
  width: positive.int(),
  height: positive.int(),
  caption: z.string().optional(),
  body: z.string().optional(),
  heading: z.string().optional(),
  category: z.number().int().min(1).max(4).optional(),
});
export const autoRollSchema = z.object({
  spec: z
    .array(model)
    .length(21)
    .refine((rows) =>
      rows.every(
        (m, i) =>
          m.id === defaults.spec[i].id &&
          m.model === defaults.spec[i].model &&
          typeof m.upper === typeof defaults.spec[i].upper &&
          typeof m.lower === typeof defaults.spec[i].lower,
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
    modelsTitle: z.string().min(1),
    modelsIntro: z.string().min(1),
    engineeringTitle: z.string().min(1),
    samplesTitle: z.string().min(1),
    samplesIntro: z.string().min(1),
    faqTitle: z.string().min(1),
    quoteTitle: z.string().min(1),
    quoteIntro: z.string().min(1),
  }),
});
export type AutoRollContent = z.infer<typeof autoRollSchema>;
export type AutoRollModel = AutoRollContent["spec"][number];
export const AUTO_ROLL_DEFAULT = autoRollSchema.parse(defaults);
export const autoRollColumns = defaults.columns as Array<
  [Exclude<keyof AutoRollModel, "id">, string]
>;
export const autoRollName = (m?: AutoRollModel | null) =>
  m?.model ?? "Help me choose";
export const autoRollMatches = (
  m: AutoRollModel,
  d?: readonly number[] | null,
) => !d || (d[0] > 0 && d[0] <= m.thickness && d[1] > 0 && d[1] <= m.width);
export const autoRollBelow = (
  m: AutoRollModel | undefined | null,
  d: readonly number[] | null,
) => Boolean(m && d && d[2] > 0 && d[2] < m.minDiameter);
export function seriesMetrics(spec: AutoRollModel[]) {
  const powers = spec.map((m) => m.mainPower);
  const max = (width: number) =>
    Math.max(
      0,
      ...spec.filter((m) => m.width >= width).map((m) => m.thickness),
    );
  return {
    at2200: max(2200),
    at2500: max(2500),
    power: Math.min(...powers) + "–" + Math.max(...powers),
    hollow: spec.filter((m) => m.id.endsWith("-hollow")).length,
    solid: spec.filter((m) => m.id.endsWith("-solid")).length,
  };
}
export function autoRollPair(
  spec: AutoRollModel[],
  current: AutoRollModel,
  dimensions?: readonly number[] | null,
) {
  const candidates = spec.filter((m) => m.id !== current.id);
  return (
    candidates.find(
      (m) => m.model.split(" ")[0] === current.model.split(" ")[0],
    ) ??
    candidates.sort(
      (a, b) =>
        Number(autoRollMatches(b, dimensions)) -
          Number(autoRollMatches(a, dimensions)) ||
        Math.abs(a.width - current.width) - Math.abs(b.width - current.width) ||
        Math.abs(a.thickness - current.thickness) -
          Math.abs(b.thickness - current.thickness) ||
        b.thickness - a.thickness,
    )[0]
  );
}
