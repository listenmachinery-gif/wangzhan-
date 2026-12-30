import { z } from "zod";
import defaults from "@/components/product-detail/tr/content.json";

export const TR_SLUG = "electric-two-roll-plate-rolling-machine";
const positive = z.number().positive().finite();
const range = z.tuple([positive, positive]).refine(([min, max]) => min <= max);
const installation = z.object({
  totalMotorKW: positive,
  approxTonnes: positive,
  controlVoltageLabelV: positive,
  mode: z.string().min(1),
  overall: z.tuple([positive, positive, positive]),
});
const model = z.object({
  id: z.string(),
  duty: z.enum(["Light duty", "Heavy duty"]),
  model: z.string(),
  maxLengthMm: positive,
  thicknessMm: range,
  diameterMm: range,
  axialLengthMm: range,
  ratedKW: positive,
  hydraulicMPa: range,
  installation: installation.nullable(),
});
const media = z.object({
  src: z.string().regex(/^\/(?!\/)[^\s?#]+$/),
  title: z.string().min(1),
  alt: z.string().min(1),
  caption: z.string().optional(),
  body: z.string().optional(),
  heading: z.string().optional(),
  category: z.number().int().min(1).max(4).optional(),
});

export const trContentSchema = z.object({
  spec: z
    .array(model)
    .length(8)
    .refine(
      (rows) =>
        rows.every((row, i) => {
          const ref = defaults.spec[i];
          return (
            row.id === ref.id &&
            row.model === ref.model &&
            row.duty === ref.duty &&
            row.maxLengthMm === ref.maxLengthMm &&
            row.axialLengthMm[1] === ref.maxLengthMm &&
            Boolean(row.installation) === Boolean(ref.installation)
          );
        }),
      "TR model order, duty and maximum length must match the product matrix.",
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

export type TrContent = z.infer<typeof trContentSchema>;
export type TrModel = TrContent["spec"][number];
export const TR_DEFAULT = trContentSchema.parse(defaults);

export const trRange = (pair: readonly number[], commas = true) =>
  pair.map((n) => (commas ? n.toLocaleString("en-US") : String(n))).join("–");
export const trRanges = (m: TrModel) =>
  [m.thicknessMm, m.diameterMm, m.axialLengthMm] as const;
export const trFits = (m: TrModel, dimensions: readonly number[]) =>
  trRanges(m).every(
    ([min, max], i) => dimensions[i] >= min && dimensions[i] <= max,
  );
export const trLabels = [
  "Sheet thickness",
  "Cylinder diameter",
  "Axial length",
  "Rated power",
  "Hydraulic pressure range",
] as const;
export const trValues = (m: TrModel) => [
  ...trRanges(m).map((pair) => trRange(pair) + " mm"),
  m.ratedKW + " kW",
  trRange(m.hydraulicMPa) + " MPa",
];
export const trName = (m: TrModel | undefined | null) =>
  m ? m.duty + " · " + m.model : "Help me choose";
