import { z } from "zod";

import type { PageDocument, PageNode } from "@/lib/page-builder/schema";

const shortText = z.string().max(240);
const longText = z.string().max(5_000);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const safeHref = z.string().max(2_048).refine(
  (value) => value.startsWith("#")
    || (value.startsWith("/") && !value.startsWith("//"))
    || value.startsWith("https://"),
  "Use a page anchor, site-relative, or HTTPS URL.",
);
const mediaPath = z.string().max(2_048).refine(
  (value) => value.startsWith("/") && !value.startsWith("//"),
  "Use a site-relative media path.",
);
const optionalMediaPath = z.union([mediaPath, z.literal("")]);
const safeSlug = z.string().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const applicationIconKeys = [
  "layers",
  "cabinet",
  "cylinder",
  "airflow",
  "forming",
  "recycle",
] as const;

export const productApplicationCardSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  enabled: z.boolean(),
  status: z.enum(["draft", "published"]),
  order: z.number().int().min(0).max(99),
  title: shortText.min(1),
  description: longText,
  image: mediaPath,
  imageAlt: shortText.min(1),
  icon: z.enum(applicationIconKeys),
  destinationType: z.enum(["application", "category", "custom"]),
  href: safeHref,
  relatedCategorySlugs: z.array(safeSlug).max(12),
  focalX: z.number().int().min(0).max(100),
  focalY: z.number().int().min(0).max(100),
  imageScale: z.number().min(0.8).max(1.3),
}).strict();

export const productApplicationsAppearanceSchema = z.object({
  backgroundColor: hexColor,
  surfaceColor: hexColor,
  cardOverlayColor: hexColor,
  textColor: hexColor,
  mutedTextColor: hexColor,
  borderColor: hexColor,
  accentColor: hexColor,
  maxWidth: z.number().int().min(960).max(1_920),
  paddingY: z.number().int().min(48).max(180),
  cardGap: z.number().int().min(12).max(48),
  desktopColumns: z.number().int().min(2).max(4),
  tabletColumns: z.number().int().min(1).max(3),
  imageAspectRatio: z.number().min(1.2).max(2.2),
  cardRadius: z.number().int().min(0).max(24),
  eyebrowSize: z.number().int().min(11).max(20),
  titleSize: z.number().int().min(40).max(72),
  titleWeight: z.number().int().min(400).max(800),
  subtitleSize: z.number().int().min(14).max(28),
  cardTitleSize: z.number().int().min(18).max(34),
  cardDescriptionSize: z.number().int().min(12).max(20),
  hoverScale: z.number().min(1).max(1.08),
  animationDuration: z.number().int().min(0).max(1_000),
}).strict();

export const productApplicationsContentSchema = z.object({
  enabled: z.boolean(),
  eyebrow: shortText,
  title: shortText.min(1),
  description: longText,
  countLabel: shortText,
  backgroundImage: optionalMediaPath,
  backgroundImageAlt: shortText,
  animationEnabled: z.boolean(),
  footerEnabled: z.boolean(),
  footerEyebrow: shortText,
  footerTitle: shortText,
  footerLinkLabel: shortText,
  footerLinkHref: safeHref,
  appearance: productApplicationsAppearanceSchema,
  cards: z.array(productApplicationCardSchema).min(1).max(12),
}).strict().superRefine((content, context) => {
  const ids = new Set(content.cards.map((card) => card.id));
  if (ids.size !== content.cards.length) {
    context.addIssue({ code: "custom", path: ["cards"], message: "Application card IDs must be unique." });
  }
});

export type ProductApplicationCard = z.infer<typeof productApplicationCardSchema>;
export type ProductApplicationsAppearance = z.infer<typeof productApplicationsAppearanceSchema>;
export type ProductApplicationsContent = z.infer<typeof productApplicationsContentSchema>;

export const DEFAULT_PRODUCT_APPLICATIONS_CONTENT: ProductApplicationsContent = {
  enabled: true,
  eyebrow: "03 / APPLICATIONS",
  title: "From Sheet Metal to Real-World Applications.",
  description: "Discover the possibilities of sheet metal fabrication through real-world components and finished products.",
  countLabel: "06 APPLICATION AREAS",
  backgroundImage: "/_optimized/products/applications/applications-metal-header.webp",
  backgroundImageAlt: "Brushed sheet metal application backdrop",
  animationEnabled: true,
  footerEnabled: true,
  footerEyebrow: "HAVE A SPECIFIC MANUFACTURING REQUIREMENT?",
  footerTitle: "Talk to our application engineers.",
  footerLinkLabel: "TALK TO OUR ENGINEERS",
  footerLinkHref: "/contact",
  appearance: {
    backgroundColor: "#171B1F",
    surfaceColor: "#1D2227",
    cardOverlayColor: "#15191D",
    textColor: "#F7F8F9",
    mutedTextColor: "#A7ADB4",
    borderColor: "#4A5056",
    accentColor: "#80C900",
    maxWidth: 1600,
    paddingY: 112,
    cardGap: 24,
    desktopColumns: 3,
    tabletColumns: 2,
    imageAspectRatio: 2.05,
    cardRadius: 6,
    eyebrowSize: 14,
    titleSize: 60,
    titleWeight: 700,
    subtitleSize: 21,
    cardTitleSize: 24,
    cardDescriptionSize: 15,
    hoverScale: 1.03,
    animationDuration: 320,
  },
  cards: [
    {
      id: "application-metal-components",
      enabled: true,
      status: "published",
      order: 0,
      title: "Metal Components",
      description: "Precision-cut parts and fabricated metal components.",
      image: "/_optimized/products/applications/metal-components.webp",
      imageAlt: "Precision sheet metal components and fabricated metal parts.",
      icon: "layers",
      destinationType: "category",
      href: "/products/series/laser-cutting-machines",
      relatedCategorySlugs: ["laser-cutting-machines"],
      focalX: 50,
      focalY: 50,
      imageScale: 1,
    },
    {
      id: "application-enclosures",
      enabled: true,
      status: "published",
      order: 1,
      title: "Enclosures & Cabinets",
      description: "Industrial housings and electrical enclosures.",
      image: "/_optimized/products/applications/enclosures-cabinets.webp",
      imageAlt: "Sheet metal electrical enclosures and industrial control cabinets.",
      icon: "cabinet",
      destinationType: "category",
      href: "/products/series/laser-cutting-machines",
      relatedCategorySlugs: ["laser-cutting-machines"],
      focalX: 50,
      focalY: 50,
      imageScale: 1,
    },
    {
      id: "application-cylinders",
      enabled: true,
      status: "published",
      order: 2,
      title: "Cylinders & Curved Parts",
      description: "Rolled cylinders, cones and curved metal sections.",
      image: "/_optimized/products/applications/cylinders-curved-parts.webp",
      imageAlt: "Rolled sheet metal cylinders, cones and curved metal sections.",
      icon: "cylinder",
      destinationType: "category",
      href: "/products/series/plate-rolling-machines",
      relatedCategorySlugs: ["plate-rolling-machines"],
      focalX: 50,
      focalY: 50,
      imageScale: 1,
    },
    {
      id: "application-hvac",
      enabled: true,
      status: "published",
      order: 3,
      title: "HVAC Ductwork",
      description: "Rectangular ducts and ventilation fittings.",
      image: "/_optimized/products/applications/hvac-ductwork.webp",
      imageAlt: "Galvanized rectangular HVAC ductwork and ventilation fittings.",
      icon: "airflow",
      destinationType: "category",
      href: "/products/series/rectangular-duct-production",
      relatedCategorySlugs: ["rectangular-duct-production", "round-duct-production"],
      focalX: 50,
      focalY: 50,
      imageScale: 1,
    },
    {
      id: "application-stamped",
      enabled: true,
      status: "published",
      order: 4,
      title: "Stamped & Formed Parts",
      description: "Pressed panels and formed sheet metal components.",
      image: "/_optimized/products/applications/stamped-formed-parts.webp",
      imageAlt: "Precision stamped and formed sheet metal components.",
      icon: "forming",
      destinationType: "category",
      href: "/products/series/press-machines",
      relatedCategorySlugs: ["press-machines", "bending-machines"],
      focalX: 50,
      focalY: 50,
      imageScale: 1,
    },
    {
      id: "application-recycling",
      enabled: true,
      status: "published",
      order: 5,
      title: "Material Recycling",
      description: "Metal scrap processing and size reduction.",
      image: "/_optimized/products/applications/material-recycling.webp",
      imageAlt: "Metal scrap recycling container filled with processed sheet metal offcuts.",
      icon: "recycle",
      destinationType: "category",
      href: "/products/series/shredders",
      relatedCategorySlugs: ["shredders"],
      focalX: 50,
      focalY: 50,
      imageScale: 1,
    },
  ],
};

export function normalizeProductApplicationsContent(
  content: ProductApplicationsContent,
): ProductApplicationsContent {
  return {
    ...content,
    cards: [...content.cards]
      .sort((left, right) => left.order - right.order)
      .map((card, index) => ({ ...card, order: index })),
  };
}

export function ensureProductApplicationsNode(document: PageDocument): PageDocument {
  if (document.nodes.some((node) => node.type === "PRODUCT_APPLICATIONS" as PageNode["type"])) return document;
  return {
    ...document,
    nodes: [
      ...document.nodes,
      {
        id: "products-applications",
        type: "PRODUCT_APPLICATIONS" as PageNode["type"],
        placement: "REPLACE_LEGACY",
        content: structuredClone(DEFAULT_PRODUCT_APPLICATIONS_CONTENT) as PageNode["content"],
      },
    ],
  };
}
