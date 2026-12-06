import { z } from "zod";

export const applicationEntityTypeSchema = z.enum([
  "HUB",
  "INDUSTRY_DIRECTORY",
  "INDUSTRY",
  "PRODUCT",
  "PROCESS_DIRECTORY",
  "PROCESS",
  "SOLUTION",
]);

export const applicationTemplateSchema = z.enum([
  "APPLICATIONS_HUB",
  "INDUSTRY_DIRECTORY",
  "INDUSTRY_DETAIL",
  "PRODUCT_APPLICATION",
  "PROCESS_DIRECTORY",
  "PROCESS_DETAIL",
  "SOLUTION_DETAIL",
]);

const internalPathSchema = z.string().min(1).refine(
  (value) => value.startsWith("/") && !value.startsWith("//") && !value.includes("\\"),
  "Expected a safe internal path.",
);

const heroSchema = z.object({
  mediaAssetId: z.string().min(1).nullable().default(null),
  src: internalPathSchema,
  mobileSrc: internalPathSchema.nullable().default(null),
  alt: z.string().trim().min(5).max(180),
  caption: z.string().trim().max(300).default(""),
  focalPoint: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).strict(),
  fit: z.enum(["cover", "contain"]),
}).strict();

const sectionItemSchema = z.object({
  id: z.string().min(1).max(160),
  title: z.string().trim().min(1).max(240),
  description: z.string().trim().max(2_000).default(""),
  imageSrc: internalPathSchema.nullable().default(null),
  imageAlt: z.string().trim().max(180).default(""),
  href: internalPathSchema.nullable().default(null),
  label: z.string().trim().max(120).default(""),
  metadata: z.record(z.string(), z.unknown()).default({}),
}).strict();

const sectionSchema = z.object({
  id: z.string().min(1).max(120),
  type: z.enum([
    "INTRO",
    "STAT_STRIP",
    "CARD_GRID",
    "PRODUCT_GRID",
    "PROCESS_ROUTE",
    "PROCESS_MATRIX",
    "MATERIALS",
    "EQUIPMENT",
    "SOLUTION",
    "TECHNICAL_NOTES",
    "RELATED_LINKS",
  ]),
  eyebrow: z.string().trim().max(100).default(""),
  title: z.string().trim().min(1).max(240),
  description: z.string().trim().max(4_000).default(""),
  visible: z.boolean(),
  order: z.number().int().min(0).max(999),
  layoutVariant: z.enum(["STANDARD", "SPLIT", "DENSE", "FEATURED", "TABLE"]),
  theme: z.enum(["LIGHT", "WARM", "DARK"]),
  items: z.array(sectionItemSchema).max(500),
}).strict();

const faqSchema = z.object({
  id: z.string().min(1).max(160),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(10).max(3_000),
  enabled: z.boolean(),
  order: z.number().int().min(0).max(999),
}).strict();

const ctaLinkSchema = z.object({
  label: z.string().trim().min(1).max(100),
  href: internalPathSchema,
}).strict();

const seoSchema = z.object({
  title: z.string().trim().min(10).max(120),
  description: z.string().trim().min(40).max(240),
  canonical: internalPathSchema,
  openGraphTitle: z.string().trim().min(10).max(140),
  openGraphDescription: z.string().trim().min(40).max(260),
  openGraphMediaId: z.string().min(1).nullable().default(null),
  robotsIndex: z.boolean(),
  primaryKeyword: z.string().trim().max(140).default(""),
}).strict();

export const applicationContentDocumentSchema = z.object({
  schemaVersion: z.literal(1),
  template: applicationTemplateSchema,
  locale: z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/),
  eyebrow: z.string().trim().max(120).default(""),
  title: z.string().trim().min(5).max(240),
  subtitle: z.string().trim().max(320).default(""),
  intro: z.string().trim().min(20).max(2_000),
  hero: heroSchema,
  sections: z.array(sectionSchema).min(1).max(40),
  faqs: z.array(faqSchema).min(1).max(60),
  cta: z.object({
    title: z.string().trim().min(5).max(180),
    description: z.string().trim().min(10).max(600),
    primary: ctaLinkSchema,
    secondary: ctaLinkSchema.nullable(),
  }).strict(),
  seo: seoSchema,
  provenance: z.object({
    sourceVersion: z.string().min(1),
    sourceIndustryIds: z.array(z.string()),
    sourceMembershipIds: z.array(z.string()),
    processCodes: z.array(z.string()),
    engineeringReviewRequired: z.boolean(),
  }).strict(),
}).strict();

export type ApplicationEntityTypeValue = z.infer<typeof applicationEntityTypeSchema>;
export type ApplicationContentDocument = z.infer<typeof applicationContentDocumentSchema>;
export type ApplicationContentSection = ApplicationContentDocument["sections"][number];

export interface ApplicationContentDraft {
  key: string;
  entityType: ApplicationEntityTypeValue;
  entityId: string;
  locale: string;
  pathname: string;
  content: ApplicationContentDocument;
}

export function parseApplicationContentDocument(value: unknown): ApplicationContentDocument {
  return applicationContentDocumentSchema.parse(value);
}
