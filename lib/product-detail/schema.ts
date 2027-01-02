import { qc11kUiFields, type Qc11kUi } from "./qc11k-ui";
import { zystContentSchema } from "./zyst-schema";
import { trContentSchema } from "./tr";
import { w11bSchema } from "./w11b";
import { autoRollSchema } from "./auto-roll";
import { w12Schema } from "./w12";
import { pressSchema } from "./press";
import { jh21Schema } from "./jh21";
import { jh25Schema } from "./jh25";
import { zytContentSchema } from "./zyt-schema";
import { zysContentSchema } from "./zys-schema";
import { z } from "zod";

import { foldingIcons, isFoldingMachine } from "@/lib/product-detail/folding";
import { pressBrakeIconKeys } from "@/lib/product-detail/press-brake-icons";

export const PRODUCT_DETAIL_ANCHORS = [
  "overview",
  "core-advantages",
  "product-details",
  "material-versatility",
  "technical-specifications",
  "optional-configurations",
  "industry-applications",
  "request-a-quote",
] as const;

export type ProductDetailAnchor = (typeof PRODUCT_DETAIL_ANCHORS)[number] | "faq" | "related-products";

export const PRODUCT_DETAIL_HERO_BACKGROUND = "/_optimized/products/product-detail-hero-background.webp";

const text = z.string().trim().min(1).max(20_000).refine(
  (value) => !/<\/?script\b/i.test(value),
  "Script markup is not allowed.",
);
const shortText = text.max(320);
const optionalShortText = z.string().trim().max(320).refine(
  (value) => !/<\/?script\b/i.test(value),
  "Script markup is not allowed.",
);
const mediaUrl = z.string().trim().min(1).max(2_048).refine(
  (value) => value.startsWith("/") && !value.startsWith("//"),
  "Media must use a site-relative URL.",
);
const optionalMediaUrl = z.string().trim().max(2_048).refine(
  (value) => !value || (value.startsWith("/") && !value.startsWith("//")),
  "Media must use a site-relative URL.",
);
const link = z.string().trim().min(1).max(2_048).refine(
  (value) => (value.startsWith("/") && !value.startsWith("//")) || value.startsWith("#") || value.startsWith("https://"),
  "Links must be site-relative, an anchor, or HTTPS.",
);
const id = z.string().trim().min(1).max(96).regex(/^[a-zA-Z0-9_-]+$/);
const sectionHeading = z.object({
  eyebrow: shortText,
  title: shortText,
  description: z.string().trim().max(5_000),
}).strict();
const cardMedia = { image: optionalMediaUrl.optional(), imageAlt: optionalShortText.optional() };
const editorialLink = z.object({ label: shortText, href: link }).strict();
const image = z.object({
  src: mediaUrl,
  alt: shortText,
  caption: optionalShortText,
}).strict();

export const productDetailPageContentSchema = z.object({
  schemaVersion: z.literal(1),
  premiumShear: z.literal(true).optional(),
  qc11kUi: z.object(Object.fromEntries(
    Object.keys(qc11kUiFields).map(key => [key, shortText]),
  ) as Record<keyof Qc11kUi, typeof shortText>).strict().optional(),
  zys: zysContentSchema.optional(),
  zyst: zystContentSchema.optional(),
  zyt: zytContentSchema.optional(),
  tr: trContentSchema.optional(),
  w11b: w11bSchema.optional(),
  autoRoll: autoRollSchema.optional(),
  w12: w12Schema.optional(),
  press: pressSchema.optional(),
  jh21: jh21Schema.optional(),
  jh25: jh25Schema.optional(),
  productId: z.string().trim().min(1).max(128),
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  migrationStatus: z.enum(["ready", "needs-review"]),
  sourceFingerprint: z.string().trim().min(1).max(128),
  reviewNotes: z.array(shortText).max(50),
  hero: z.object({
    eyebrow: shortText,
    title: shortText,
    tagline: optionalShortText.default(""),
    paragraphs: z.array(text).min(1).max(2),
    highlights: z.array(shortText).min(1).max(3),
    backgroundImage: mediaUrl.default(PRODUCT_DETAIL_HERO_BACKGROUND),
    image: mediaUrl,
    imageAlt: shortText,
    imageCaption: optionalShortText,
    hideSecondaryView: z.boolean().optional(),
    imagePosition: z.enum(["center", "top", "bottom", "left", "right"]),
    imageScale: z.number().min(0.5).max(1.5),
    primaryCta: z.object({ label: shortText, href: link }).strict(),
    secondaryCta: z.object({ label: shortText, href: link }).strict(),
  }).strict(),
  sections: z.object({
    overview: sectionHeading.extend({
      paragraphs: z.array(text).min(1).max(6),
      highlights: z.array(z.object({ label: shortText, value: shortText, ...cardMedia, iconKey: z.enum(pressBrakeIconKeys).optional(), foldingIcon: z.enum(foldingIcons).optional() }).strict()).max(8),
      image: image,
    }).strict(),
    "core-advantages": sectionHeading.extend({
      items: z.array(z.object({
        id,
        title: shortText,
        description: text,
        image: optionalMediaUrl,
        imageAlt: optionalShortText,
        iconKey: z.enum(pressBrakeIconKeys).optional(),
        foldingIcon: z.enum(foldingIcons).optional(),
      }).strict()).min(1).max(12),
    }).strict(),
    "product-details": sectionHeading.extend({
      links: z.array(editorialLink).max(6).optional(),
      machineFigure: image.optional(),
      items: z.array(z.object({
        id,
        image: optionalMediaUrl,
        alt: optionalShortText,
        caption: optionalShortText,
        componentName: shortText,
        technicalDescription: text,
      }).strict()).min(1).max(30),
    }).strict(),
    "material-versatility": sectionHeading.extend({
      links: z.array(editorialLink).max(6).optional(),
      items: z.array(z.object({
        id,
        material: shortText,
        capability: text,
        limitations: text,
        verified: z.boolean(),
        approvedImage: optionalMediaUrl.optional(),
        image: optionalMediaUrl.default(""),
        imageAlt: optionalShortText.default(""),
      }).strict()).max(30),
      note: text,
    }).strict(),
    "technical-specifications": sectionHeading.extend({
      links: z.array(editorialLink).max(6).optional(),
      columns: z.array(z.object({ key: id, label: shortText, unit: optionalShortText }).strict()).max(30),
      rows: z.array(z.object({ id, cells: z.record(id, z.string().max(5_000)) }).strict()).max(1_000),
      note: z.string().trim().max(5_000),
    }).strict().superRefine((value, context) => {
      const keys = value.columns.map((column) => column.key);
      if (new Set(keys).size !== keys.length) context.addIssue({ code: "custom", path: ["columns"], message: "Specification column keys must be unique." });
      value.rows.forEach((row, rowIndex) => {
        const rowKeys = Object.keys(row.cells);
        if (rowKeys.length !== keys.length || rowKeys.some((key) => !keys.includes(key))) {
          context.addIssue({ code: "custom", path: ["rows", rowIndex, "cells"], message: "Every specification row must match the declared columns." });
        }
      });
    }),
    "workshop-fit": sectionHeading.extend({ calculatorTitle: shortText, note: text }).strict().optional(),
    "optional-configurations": sectionHeading.extend({
      items: z.array(z.object({
        id,
        title: shortText,
        description: text,
        image: optionalMediaUrl,
        imageAlt: optionalShortText,
        compatibleModels: z.array(shortText).max(100),
        premiumHidden: z.boolean().optional(),
        availability: z.enum(["standard", "optional", "custom"]),
      }).strict()).min(1).max(40),
    }).strict(),
    "industry-applications": sectionHeading.extend({
      items: z.array(z.object({
        id,
        title: shortText,
        description: text,
        productOrPart: shortText,
        approvedImage: optionalMediaUrl.optional(),
        linkLabel: optionalShortText.optional(),
        image: optionalMediaUrl,
        imageAlt: optionalShortText,
        href: z.union([link, z.literal("")]),
      }).strict()).min(1).max(40),
    }).strict(),
    faq: sectionHeading.extend({
      items: z.array(z.object({ id, question: shortText, answer: text }).strict()).min(1).max(12),
    }).strict().optional(),
    "related-products": sectionHeading.extend({
      items: z.array(z.object({
        id,
        title: shortText,
        description: text,
        image: mediaUrl,
        imageAlt: shortText,
        href: link,
        ctaLabel: shortText,
      }).strict()).min(1).max(12),
    }).strict().optional(),
    "request-a-quote": sectionHeading.extend({
      services: z.array(z.object({ id, number: shortText, title: shortText, description: text, ...cardMedia, foldingIcon: z.enum(foldingIcons).optional() }).strict()).min(1).max(8),
      formHeading: shortText,
      formDescription: text,
      submitLabel: shortText,
      successMessage: text,
      fields: z.object({
        name: z.object({ label: shortText, placeholder: optionalShortText, required: z.boolean() }).strict(),
        company: z.object({ label: shortText, placeholder: optionalShortText, required: z.boolean() }).strict(),
        email: z.object({ label: shortText, placeholder: optionalShortText, required: z.boolean() }).strict(),
        phone: z.object({ label: shortText, placeholder: optionalShortText, required: z.boolean() }).strict(),
        country: z.object({ label: shortText, placeholder: optionalShortText, required: z.boolean() }).strict(),
        requirement: z.object({ label: shortText, placeholder: optionalShortText, required: z.boolean() }).strict(),
      }).strict(),
    }).strict(),
  }).strict(),
  seo: z.object({
    title: shortText,
    description: text.max(1_000),
    canonical: z.string().trim().regex(/^\/products\/[a-z0-9]+(?:-[a-z0-9]+)*$/),
    openGraphImage: mediaUrl,
    openGraphImageAlt: shortText,
    robotsIndex: z.boolean(),
    targetKeyword: optionalShortText.optional(),
  }).strict(),
}).strict().superRefine((content, context) => {
  const details = content.sections["product-details"];
  if (isFoldingMachine(content.slug) && details.machineFigure) return;
  details.items.forEach((item, index) => {
    if (!item.image || !item.alt) context.addIssue({ code: "custom", path: ["sections", "product-details", "items", index], message: "Detail photos require a URL and alt text." });
  });
});

export type ProductDetailPageContent = z.infer<typeof productDetailPageContentSchema>;

