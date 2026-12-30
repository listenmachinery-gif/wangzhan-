import { z } from "zod";
import defaults from "@/components/product-detail/w12/content.json";

export const W12_SLUG = "hydraulic-four-roll-plate-rolling-machine";
const positive = z.number().positive().finite();
const route = z.string().regex(/^\/(?!\/)[^\s?#]+$/);
const optionalRoute = z.union([route, z.literal("")]);
const image = z.object({
  src: route,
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
const support = image
  .extend({
    id: z.string().regex(/^[a-z0-9-]{1,80}$/),
    enabled: z.boolean(),
    order: z.number().int(),
    src: optionalRoute,
    filename: z.string(),
    title: z.string().max(160),
    alt: z.string().max(280),
    caption: z.string().max(1000),
    body: z.string().max(3000),
  })
  .refine(
    (m) => !m.enabled || Boolean(m.src && m.title.trim() && m.alt.trim()),
  );
const model = z.object({
  id: z.string(),
  model: z.string(),
  thickness: positive,
  prebend: positive,
  length: positive,
  yield: z.literal(245),
  top: positive,
  bottom: positive,
  side: positive,
  power: positive,
});
export const w12Schema = z.object({
  spec: z
    .array(model)
    .length(29)
    .refine((rows) =>
      rows.every(
        (m, i) =>
          m.id === defaults.spec[i].id &&
          m.model === defaults.spec[i].model &&
          [2050, 2550, 3100].includes(m.length) &&
          m.prebend <= m.thickness,
      ),
    ),
  media: z.object({
    hero: z.array(image).length(2),
    detail: z.array(image.required({ heading: true, body: true })).length(5),
    work: z.array(image.required({ caption: true, category: true })).length(10),
    support: z
      .array(support)
      .max(24)
      .refine(
        (items) => new Set(items.map((item) => item.id)).size === items.length,
      ),
    industry: z
      .array(
        image
          .extend({ src: optionalRoute })
          .required({ caption: true, body: true }),
      )
      .length(6),
  }),
  supports: z.object({
    enabled: z.boolean(),
    title: z.string().min(1).max(160),
    intro: z.string().max(500),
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
export type W12Content = z.infer<typeof w12Schema>;
export type W12Model = W12Content["spec"][number];
export type W12Support = W12Content["media"]["support"][number];
export const W12_DEFAULT = w12Schema.parse(defaults);
export const w12Columns = defaults.columns as Array<
  [Exclude<keyof W12Model, "id">, string]
>;
export const w12Name = (m?: W12Model | null) => m?.model ?? "Help me choose";
export const w12Matches = (
  m: W12Model,
  dims: readonly number[] | null,
  process: string,
) =>
  !dims ||
  (dims[0] > 0 &&
    dims[0] <= m[process === "prebend" ? "prebend" : "thickness"] &&
    dims[1] > 0 &&
    dims[1] <= m.length);
export const seriesMetrics = (spec: W12Model[], length: number) =>
  spec
    .filter((m) => m.length === length)
    .reduce<
      Pick<W12Model, "thickness" | "prebend">
    >((top, m) => (m.thickness > top.thickness ? m : top), { thickness: 0, prebend: 0 });
export const w12Supports = (content: W12Content) =>
  content.supports.enabled
    ? content.media.support
        .filter((m) => m.enabled && m.src)
        .sort((a, b) => a.order - b.order)
    : [];
