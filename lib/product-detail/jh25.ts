import { z } from "zod";
import defaults from "@/components/product-detail/jh25/content.json";

export const JH25_SLUG = "jh25-two-point-pneumatic-power-press";
export const JH25_DEFAULT_INDEX = 4;
const text = z.string().trim().min(1).max(600);
const body = z.string().trim().min(1).max(3000);
const image = z.object({
  src: z.string().regex(/^\/(?!\/)[^\s\\?#]+$/),
  title: text,
  alt: text,
  caption: text,
  body,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export const jh25Schema = z.object({
  copy: z.object({
    heading: z.literal("JH25 Two-Point Pneumatic Power Press"),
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
    hero: z.array(image).length(2),
    detail: z.array(image).length(5),
    work: z.array(image).length(6),
    industry: z.array(image).length(6),
  }),
  faq: z.array(z.tuple([text, body])).length(8),
  show: z.object({
    detail: z.boolean(),
    work: z.boolean(),
    industry: z.boolean(),
    faq: z.boolean(),
  }),
});
export type JH25Content = z.infer<typeof jh25Schema>;
export const JH25_DEFAULT = jh25Schema.parse(defaults);
// All displayed and downloadable specifications use the exact workbook matrix.
export const JH25_SPEC = defaults.spec;
export type JH25Spec = typeof JH25_SPEC;
export const JH25_QUICK_ROWS = [0, 13, 15, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export function jh25Name(spec: JH25Spec, index: number) {
  return `${spec.models[Math.floor(index / 2)]} ${index % 2 ? "S" : "H"}`;
}
export function jh25Variant(spec: JH25Spec, index: number) {
  return spec.rows
    .filter(
      (row) => row.variant === "H/S" || row.variant === (index % 2 ? "S" : "H"),
    )
    .map(({ name, unit, values }) => ({
      name,
      unit,
      value: values[Math.floor(index / 2)],
    }));
}
export function jh25Value(spec: JH25Spec, index: number, name: string) {
  return jh25Variant(spec, index).find((row) => row.name === name)?.value;
}
export function jh25Range(spec: JH25Spec, index: number) {
  const source = spec.rows[index];
  const data =
    source.variant === "H"
      ? [...source.values, ...spec.rows[index + 1].values]
      : source.values;
  const values = data.map((value) => Number(String(value).split("×")[0]));
  return [Math.min(...values), Math.max(...values)]
    .map((value) => value.toLocaleString("en-US"))
    .join("–");
}
export function jh25Matches(
  spec: JH25Spec,
  index: number,
  minimum: readonly number[],
) {
  const dimensions = String(jh25Value(spec, index, "Bolster dimensions"))
    .split("×")
    .map(Number);
  return [
    Number(jh25Value(spec, index, "Nominal capacity")),
    ...dimensions,
  ].every((value, i) => value >= minimum[i]);
}
export function jh25Summary(spec: JH25Spec, index: number) {
  return `${jh25Value(spec, index, "Nominal capacity")} kN · ${jh25Value(spec, index, "Slide stroke")} mm stroke · ${jh25Value(spec, index, "Fixed speed")} spm fixed speed`;
}
export function jh25PartValue(spec: JH25Spec, index: number, part: number) {
  if (part === 0)
    return `Slide bottom · ${jh25Value(spec, index, "Slide bottom dimensions")} mm`;
  if (part === 1)
    return `Bolster · ${jh25Value(spec, index, "Bolster dimensions")} mm`;
  if (part === 4)
    return `Motor power · ${jh25Value(spec, index, "Motor power")} kW`;
  return "";
}
export function jh25Compare(
  spec: JH25Spec,
  a: number,
  b: number,
  only: boolean,
) {
  const right = jh25Variant(spec, b);
  return jh25Variant(spec, a)
    .map((row, i) => ({
      ...row,
      right: right[i].value,
      different: row.value !== right[i].value,
    }))
    .filter((row) => !only || row.different);
}
export function jh25Csv(spec: JH25Spec) {
  const table = [
    ["Specification", "Unit", "Variant", ...spec.models],
    ...spec.rows.map((row) => [row.name, row.unit, row.variant, ...row.values]),
  ];
  return table
    .map((row) =>
      row
        .map((value) => '"' + String(value).replaceAll('"', '""') + '"')
        .join(","),
    )
    .join("\r\n");
}
