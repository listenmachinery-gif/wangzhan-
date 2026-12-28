import { z } from "zod";

export const ZYS_SLUG = "single-table-fiber-laser-cutting-machine";
export const ZYS_MODELS = ["ZYS-3015", "ZYS-6015", "ZYS-4020", "ZYS-6020"] as const;
export const ZYS_SECTIONS = [
  "product-details", "technical-specifications", "test-cut", "optional-configurations",
  "industry-applications", "faq", "request-a-quote",
] as const;

const text = z.string().max(4000);
const path = z.string().max(2048).refine((url) => url === "" || /^\/(?![\/\\])|^https:\/\//i.test(url));
const media = z.object({ image: path, alt: text, width: z.number().int().positive().optional(), height: z.number().int().positive().optional() });
const titled = media.extend({ title: text });
const answer = z.object({ title: text, answer: text });

export const zysContentSchema = z.object({
  name: text,
  series: text,
  views: z.array(titled).length(2),
  models: z.array(z.object({
    id: z.enum(ZYS_MODELS),
    length: z.number().finite().positive(),
    width: z.number().finite().positive(),
    views: z.array(titled).length(2).optional(),
  })).length(4).refine((models) => models.every(({ id }, index) => id === ZYS_MODELS[index])),
  power: z.array(z.number().int().positive()).min(1).max(15),
  specs: z.array(z.object({ label: text, value: text })).min(1).max(24),
  dataSheet: path,
  copy: z.record(z.enum(ZYS_SECTIONS), z.object({ eyebrow: text, title: text, description: text })),
  parts: z.array(titled.extend({ description: text, check: text, callout: z.enum(["", "gantry", "head", "guides", "bed"]).default("") })).min(1).max(20),
  samples: z.array(titled.extend({ id: text, description: text, category: text, featured: z.boolean() })).max(64)
    .refine((samples) => new Set(samples.map(({ id }) => id)).size === samples.length),
  options: z.array(titled.extend({ kind: z.enum(["laser", "head"]), brand: text, alternate: media.optional() })).max(45),
  industries: z.array(titled.extend({ description: text, typical: text, mobileImage: path, tubeParts: text.optional(), tab: text.optional() })).max(24),
  materials: z.array(answer).max(24),
  faq: z.array(answer.extend({ label: text, href: z.union([path, z.string().regex(/^#[a-z][a-z0-9-]*$/)]) })).max(24),
  seo: z.object({ title: text, description: text, robotsIndex: z.boolean() }),
});

export type ZysContent = z.infer<typeof zysContentSchema>;
export type ZysModel = ZysContent["models"][number];
export type ZysSection = (typeof ZYS_SECTIONS)[number];
