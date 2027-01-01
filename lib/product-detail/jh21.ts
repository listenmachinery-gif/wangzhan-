import { z } from "zod";
import defaults from "@/components/product-detail/jh21/content.json";

export const JH21_SLUG = "pneumatic-punch-press";
export const JH21_DEFAULT_INDEX = 4;
const text = z.string().trim().min(1).max(600);
const body = z.string().trim().min(1).max(3000);
const media = z.object({
  src: z.string().regex(/^\/(?!\/)[^\s\\?#]+$/),
  title: text,
  alt: text,
  caption: text,
  body,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const jh21Schema = z.object({
  copy: z.object({
    heading: z.literal("JH21 Pneumatic Power Press"),
    eyebrow: text,
    intro: body,
    title: text,
    description: text,
    models: text,
    engineering: text,
    samples: text,
    quote: text,
    modelsIntro: body,
    engineeringIntro: body,
    samplesIntro: body,
    quoteIntro: body,
  }),
  media: z.object({
    hero: z.array(media).length(2),
    detail: z.array(media).length(6),
    work: z.array(media).length(14),
    industry: z.array(media).length(6),
  }),
  faq: z.array(z.tuple([text, body])).length(8),
  show: z.object({
    detail: z.boolean(),
    work: z.boolean(),
    industry: z.boolean(),
    faq: z.boolean(),
  }),
});

export type JH21Content = z.infer<typeof jh21Schema>;
export const JH21_DEFAULT = jh21Schema.parse(defaults);
// The original workbook is authoritative. CMS content does not override these values.
export const JH21_SPEC = defaults.spec;
export type JH21Spec = typeof JH21_SPEC;
export type JH21Row = JH21Spec["rows"][number];

export function jh21Name(row: JH21Row) {
  return `${row[0]} ${row[1]}`;
}
export function jh21Range(spec: JH21Spec, index: number) {
  const values = spec.rows.map((row) => Number(row[index]));
  return [Math.min(...values), Math.max(...values)]
    .map((value) => value.toLocaleString("en-US"))
    .join("–");
}
export function jh21Matches(row: JH21Row, minimum: readonly number[]) {
  return [2, 15, 16].every((index, i) => Number(row[index]) >= minimum[i]);
}
export function jh21PartValue(row: JH21Row, index: number) {
  return (
    [
      `${row[15]} × ${row[16]} mm bolster`,
      `${row[7]} mm max. die set height`,
      `${row[11]} × ${row[12]} mm slide bottom`,
    ][index] ?? ""
  );
}
export function jh21Summary(row: JH21Row) {
  return `${row[2]} kN · ${jh21PartValue(row, 0)} · ${row[4]} mm stroke`;
}
export function jh21Comparison(
  spec: JH21Spec,
  a: number,
  b: number,
  only: boolean,
) {
  return spec.groups
    .flatMap((g) => g.indices)
    .map((index) => {
      const header = spec.headers[index];
      const split = header.lastIndexOf(" (");
      const left = spec.rows[a][index];
      const right = spec.rows[b][index];
      return {
        name: header.slice(0, split),
        unit: header.slice(split + 2, -1),
        left,
        right,
        different: left !== right,
      };
    })
    .filter((row) => !only || row.different);
}
export function jh21Csv(spec: JH21Spec) {
  return [spec.headers, ...spec.rows]
    .map((row) =>
      row
        .map((value) => '"' + String(value).replaceAll('"', '""') + '"')
        .join(","),
    )
    .join("\r\n");
}
