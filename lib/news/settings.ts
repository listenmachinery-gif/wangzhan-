import { z } from "zod";

export const NEWS_SETTINGS_KEY = "news.editorial.settings";
const key = z.string().min(1).max(100).regex(/^[a-z0-9-]+$/);
const label = z.string().trim().min(1).max(120);
const named = { id: key, label, slug: key, visible: z.boolean(), order: z.number().int().min(0).max(9999) };
const categorySchema = z.object({ ...named, title: z.string().trim().max(120), description: z.string().trim().max(320) }).strict();
const tagSchema = z.object(named).strict();
const avatar = z.string().max(2048).refine((value) => !value || /^\/(?![\/\\])/.test(value));
const authorSchema = z.object({
  id: key, name: label, role: z.string().max(160), avatar, bio: z.string().max(3000),
  linkedin: z.string().max(2048).refine((value) => !value || /^https:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_%/-]+$/.test(value)),
  visible: z.boolean(),
}).strict();

export const NEWS_PAGE_SIZES = [9, 12, 15, 18, 24] as const;
export const newsSettingsSchema = z.object({
  pageSize: z.union([z.literal(9), z.literal(12), z.literal(15), z.literal(18), z.literal(24)]),
  hideEmptyCategories: z.boolean(),
  categories: z.array(categorySchema).max(50),
  tags: z.array(tagSchema).max(100),
  authors: z.array(authorSchema).max(50),
}).strict().superRefine((value, ctx) => {
  for (const key of ["categories", "tags", "authors"] as const) {
    const entries = value[key];
    if (new Set(entries.map((entry) => entry.id)).size !== entries.length) ctx.addIssue({ code: "custom", path: [key], message: "记录 ID 不能重复。" });
  }
  for (const key of ["categories", "tags"] as const) {
    if (new Set(value[key].map((entry) => entry.slug)).size !== value[key].length) ctx.addIssue({ code: "custom", path: [key], message: "网址 Slug 不能重复。" });
  }
});
export type NewsSettings = z.infer<typeof newsSettingsSchema>;
export type NewsEditorialCategory = NewsSettings["categories"][number];

export const defaultNewsSettings: NewsSettings = {
  pageSize: 9,
  hideEmptyCategories: true,
  categories: ["Press Brakes", "Shearing Machines", "Buying Guides", "Technical Insights", "Customer Cases", "Company News", "Maintenance"].map((label, order) => {
    const slug = label.toLowerCase().replaceAll(" ", "-");
    return { id: slug, label, slug, visible: true, order, title: "", description: "" };
  }),
  tags: [],
  authors: [],
};
