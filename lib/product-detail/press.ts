import { z } from "zod";
import defaults from "@/components/product-detail/press/content.json";

export const PRESS_SLUG = "mechanical-punch-press";
const copy = z.string().trim().min(1).max(600);
const image = z.object({
  src: z.string().regex(/^\/(?!\/)[^\s\\?#]+$/),
  title: copy,
  alt: copy,
  caption: z.string().max(600),
  body: z.string().max(3000),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export const pressSchema = z.object({
  spec: z.object({
    models: z
      .array(z.string())
      .length(7)
      .refine((models) =>
        models.every((model, i) => model === defaults.spec.models[i]),
      ),
    rows: z
      .array(
        z.object({
          name: z.string(),
          unit: z.string(),
          values: z
            .array(z.union([z.number().positive().finite(), z.literal("/")]))
            .length(7),
        }),
      )
      .length(25)
      .refine((rows) =>
        rows.every(
          (row, i) =>
            row.name === defaults.spec.rows[i].name &&
            row.unit === defaults.spec.rows[i].unit &&
            row.values.every(
              (value, j) => (value === "/") === (i === 19 && j >= 5),
            ),
        ),
      ),
    notes: z.array(copy).length(2),
  }),
  media: z.object({
    hero: z.array(image).length(2),
    detail: z
      .array(image.extend({ eyebrow: copy, summary: copy, motor: z.boolean() }))
      .length(5)
      .refine((items) => items.filter((item) => item.motor).length === 1),
    work: z
      .array(image.extend({ category: z.number().int().min(0).max(2) }))
      .length(10),
    industry: z.array(image).length(6),
  }),
  faq: z.array(z.tuple([copy, z.string().trim().min(1).max(3000)])).length(8),
  copy: z.object({
    heading: copy,
    eyebrow: copy,
    intro: copy,
    title: copy,
    description: copy,
    models: copy,
    engineering: copy,
    samples: copy,
    quote: copy,
    quoteIntro: copy,
  }),
  show: z.object({
    detail: z.boolean(),
    work: z.boolean(),
    industry: z.boolean(),
    faq: z.boolean(),
  }),
});

export type PressContent = z.infer<typeof pressSchema>;
export const PRESS_DEFAULT = pressSchema.parse(defaults);

export function pressRange(spec: PressContent["spec"], index: number) {
  const row = index < 2 ? 0 : index;
  const values = spec.rows[row].values.filter(
    (value, i): value is number =>
      typeof value === "number" &&
      (index > 1 || spec.models[i].startsWith(index === 0 ? "J23" : "J21")),
  );
  return [Math.min(...values), Math.max(...values)]
    .map((value) => value.toLocaleString("en-US"))
    .join("–");
}

export function pressSummary(spec: PressContent["spec"], index: number) {
  const value = (row: number) => spec.rows[row].values[index];
  return `${value(0)} kN · ${value(8)} × ${value(7)} mm bed · ${value(2)} mm stroke`;
}
