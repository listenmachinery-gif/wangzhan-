import { z } from "zod";

import type { PageDocument, PageNode } from "@/lib/page-builder/schema";

const shortText = z.string().max(240);
const longText = z.string().max(5_000);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const engineeringSupportServiceSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  enabled: z.boolean(),
  order: z.number().int().min(0).max(20),
  icon: z.enum(["shield-check", "layers", "headset", "settings"]),
  title: shortText.min(1),
  description: longText.min(1),
  bullets: z.array(shortText.min(1)).min(1).max(6),
}).strict();

export const engineeringSupportAppearanceSchema = z.object({
  backgroundColor: hexColor,
  textColor: hexColor,
  mutedTextColor: hexColor,
  accentColor: hexColor,
  dividerColor: hexColor,
  waveColor: hexColor,
  maxWidth: z.number().int().min(960).max(1_920),
  paddingY: z.number().int().min(48).max(180),
  eyebrowSize: z.number().int().min(11).max(20),
  titleSize: z.number().int().min(40).max(72),
  subtitleSize: z.number().int().min(14).max(28),
  serviceTitleSize: z.number().int().min(18).max(34),
  bodySize: z.number().int().min(13).max(24),
  iconSize: z.number().int().min(48).max(96),
}).strict();

export const engineeringSupportContentSchema = z.object({
  enabled: z.boolean(),
  sectionNumber: shortText.min(1),
  eyebrow: shortText.min(1),
  heading: shortText.min(1),
  subtitle: longText.min(1),
  services: z.array(engineeringSupportServiceSchema).min(1).max(6),
  appearance: engineeringSupportAppearanceSchema,
}).strict().superRefine((content, context) => {
  const ids = new Set(content.services.map((service) => service.id));
  if (ids.size !== content.services.length) {
    context.addIssue({ code: "custom", path: ["services"], message: "Service IDs must be unique." });
  }
});

export type EngineeringSupportContent = z.infer<typeof engineeringSupportContentSchema>;

export const DEFAULT_ENGINEERING_SUPPORT_CONTENT: EngineeringSupportContent = {
  enabled: true,
  sectionNumber: "05",
  eyebrow: "ENGINEERING & SUPPORT",
  heading: "Confidence Beyond the Machine.",
  subtitle: "Comprehensive technical support and reliable service throughout your machine’s lifecycle.",
  services: [
    {
      id: "quality-control",
      enabled: true,
      order: 0,
      icon: "shield-check",
      title: "Quality Control",
      description: "Rigorous inspection and testing ensure reliable performance and long service life.",
      bullets: ["Strict inspection standards", "Full functional testing", "Consistent, stable quality"],
    },
    {
      id: "custom-configuration",
      enabled: true,
      order: 1,
      icon: "layers",
      title: "Custom Configuration",
      description: "Flexible, application-oriented solutions to match your production needs.",
      bullets: ["Tailored specifications", "Optional features and tooling", "Process and layout advice"],
    },
    {
      id: "technical-support",
      enabled: true,
      order: 2,
      icon: "headset",
      title: "Technical Support",
      description: "Professional and responsive assistance to keep your equipment running efficiently.",
      bullets: ["Remote and on-site support", "Operation and maintenance training", "Timely troubleshooting"],
    },
    {
      id: "spare-parts",
      enabled: true,
      order: 3,
      icon: "settings",
      title: "Spare Parts",
      description: "Genuine, high-quality spare parts with efficient supply to minimize downtime.",
      bullets: ["Original parts assurance", "Fast and reliable delivery", "Long-term supply availability"],
    },
  ],
  appearance: {
    backgroundColor: "#F8FAFC",
    textColor: "#082746",
    mutedTextColor: "#63768A",
    accentColor: "#80C900",
    dividerColor: "#DCE4EC",
    waveColor: "#E7EEF5",
    maxWidth: 1680,
    paddingY: 68,
    eyebrowSize: 14,
    titleSize: 60,
    subtitleSize: 21,
    serviceTitleSize: 25,
    bodySize: 17,
    iconSize: 72,
  },
};

export function normalizeEngineeringSupportContent(content: EngineeringSupportContent): EngineeringSupportContent {
  return {
    ...content,
    services: [...content.services]
      .sort((left, right) => left.order - right.order)
      .map((service, index) => ({ ...service, order: index })),
  };
}

export function ensureEngineeringSupportNode(document: PageDocument): PageDocument {
  const existing = document.nodes.find((node) => node.type === "PRODUCT_ENGINEERING_SUPPORT" as PageNode["type"]);
  if (existing) {
    const parsed = engineeringSupportContentSchema.safeParse(existing.content);
    if (!parsed.success) return document;
    return {
      ...document,
      nodes: document.nodes.map((node) => node.id === existing.id
        ? { ...node, content: structuredClone(normalizeEngineeringSupportContent(parsed.data)) as PageNode["content"] }
        : node),
    };
  }
  return {
    ...document,
    nodes: [...document.nodes, {
      id: "products-engineering-support",
      type: "PRODUCT_ENGINEERING_SUPPORT" as PageNode["type"],
      placement: "REPLACE_LEGACY",
      content: structuredClone(DEFAULT_ENGINEERING_SUPPORT_CONTENT) as PageNode["content"],
    }],
  };
}
