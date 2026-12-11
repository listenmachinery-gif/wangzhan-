import { z } from "zod";

import type { PageDocument, PageNode } from "@/lib/page-builder/schema";
import { normalizeProductHref, productPublicPath } from "@/lib/products/public-product-url";

const shortText = z.string().max(240);
const longText = z.string().max(5_000);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const sitePath = z.string().max(2_048).refine(
  (value) => value.startsWith("#") || (value.startsWith("/") && !value.startsWith("//")),
  "Use a page anchor or site-relative URL.",
);
const optionalSitePath = z.union([sitePath, z.literal("")]);
const mediaPath = z.string().max(2_048).refine(
  (value) => value.startsWith("/") && !value.startsWith("//"),
  "Use a site-relative media path.",
);
const optionalMediaPath = z.union([mediaPath, z.literal("")]);

export const featuredMachineSlotSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  productId: z.string().max(120),
  productSlug: z.string().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  enabled: z.boolean(),
  order: z.number().int().min(0).max(99),
  placement: z.enum(["primary", "secondary"]),
  number: z.string().min(1).max(12),
  technicalLabel: shortText,
  customName: shortText,
  customDescription: longText,
  image: optionalMediaPath,
  mobileImage: optionalMediaPath,
  imageAlt: shortText,
  desktopScale: z.number().min(0.5).max(1.6),
  desktopX: z.number().int().min(-240).max(240),
  desktopY: z.number().int().min(-180).max(180),
  mobileScale: z.number().min(0.5).max(1.5),
  mobileX: z.number().int().min(-120).max(120),
  mobileY: z.number().int().min(-120).max(120),
  cardBackground: optionalMediaPath,
  cardBackgroundColor: hexColor,
  buttonLabel: shortText.min(1),
  customHref: optionalSitePath,
  animationEnabled: z.boolean(),
}).strict();

export const featuredMachinesAppearanceSchema = z.object({
  backgroundColor: hexColor,
  gradientEnabled: z.boolean(),
  gradientFrom: hexColor,
  gradientTo: hexColor,
  gradientAngle: z.number().int().min(0).max(360),
  maxWidth: z.number().int().min(960).max(1_920),
  paddingY: z.number().int().min(48).max(180),
  cardGap: z.number().int().min(12).max(48),
  primaryColumnPercent: z.number().int().min(50).max(64),
  primaryCardHeight: z.number().int().min(520).max(760),
  secondaryCardHeight: z.number().int().min(240).max(380),
  cardBackgroundColor: hexColor,
  cardRadius: z.number().int().min(0).max(24),
  fontFamily: z.enum(["site", "arial", "serif"]),
  eyebrowSize: z.number().int().min(11).max(20),
  eyebrowWeight: z.number().int().min(400).max(800),
  titleSize: z.number().int().min(40).max(72),
  titleWeight: z.number().int().min(400).max(800),
  subtitleSize: z.number().int().min(14).max(28),
  subtitleColor: hexColor.default("#707780"),
  subtitleWeight: z.number().int().min(300).max(800).default(400),
  productTitleSize: z.number().int().min(22).max(44),
  productTitleColor: hexColor.default("#20242A"),
  productTitleWeight: z.number().int().min(300).max(800).default(700),
  secondaryProductTitleSize: z.number().int().min(18).max(36),
  technicalLabelSize: z.number().int().min(10).max(20),
  technicalLabelColor: hexColor.default("#707780"),
  technicalLabelWeight: z.number().int().min(300).max(800).default(700),
  descriptionSize: z.number().int().min(12).max(22),
  descriptionColor: hexColor.default("#707780"),
  descriptionWeight: z.number().int().min(300).max(800).default(400),
  textColor: hexColor,
  mutedTextColor: hexColor,
  accentColor: hexColor,
  buttonStyle: z.enum(["link", "solid", "outline"]),
  animationDuration: z.number().int().min(0).max(1_000),
}).strict();

export const featuredMachinesContentSchema = z.object({
  enabled: z.boolean(),
  eyebrow: shortText,
  title: shortText.min(1),
  subtitle: longText,
  topLinkLabel: shortText.min(1),
  topLinkHref: sitePath,
  backgroundImage: optionalMediaPath,
  backgroundImageAlt: shortText,
  animationEnabled: z.boolean(),
  appearance: featuredMachinesAppearanceSchema,
  machines: z.array(featuredMachineSlotSchema).length(3),
}).strict().superRefine((content, context) => {
  const ids = new Set(content.machines.map((machine) => machine.id));
  if (ids.size !== content.machines.length) {
    context.addIssue({ code: "custom", path: ["machines"], message: "Machine slot IDs must be unique." });
  }
  if (content.machines.filter((machine) => machine.placement === "primary").length !== 1) {
    context.addIssue({ code: "custom", path: ["machines"], message: "Exactly one flagship machine is required." });
  }
});

export type FeaturedMachineSlot = z.infer<typeof featuredMachineSlotSchema>;
export type FeaturedMachinesAppearance = z.infer<typeof featuredMachinesAppearanceSchema>;
export type FeaturedMachinesContent = z.infer<typeof featuredMachinesContentSchema>;

export const DEFAULT_FEATURED_MACHINES_CONTENT: FeaturedMachinesContent = {
  enabled: true,
  eyebrow: "FEATURED MACHINES",
  title: "Built for Performance.",
  subtitle: "Engineered for precision, productivity and demanding industrial applications.",
  topLinkLabel: "Explore All Machines",
  topLinkHref: "#machine-series",
  backgroundImage: "/_optimized/products/featured-machines/backgrounds/industrial-section-background.webp",
  backgroundImageAlt: "Light grey ZYRON industrial studio background",
  animationEnabled: true,
  appearance: {
    backgroundColor: "#F5F6F7",
    gradientEnabled: true,
    gradientFrom: "#F7F8F9",
    gradientTo: "#E8EBEE",
    gradientAngle: 145,
    maxWidth: 1600,
    paddingY: 112,
    cardGap: 24,
    primaryColumnPercent: 56,
    primaryCardHeight: 640,
    secondaryCardHeight: 308,
    cardBackgroundColor: "#E4E7EA",
    cardRadius: 6,
    fontFamily: "site",
    eyebrowSize: 14,
    eyebrowWeight: 700,
    titleSize: 60,
    titleWeight: 700,
    subtitleSize: 21,
    subtitleColor: "#707780",
    subtitleWeight: 400,
    productTitleSize: 34,
    productTitleColor: "#20242A",
    productTitleWeight: 700,
    secondaryProductTitleSize: 27,
    technicalLabelSize: 13,
    technicalLabelColor: "#707780",
    technicalLabelWeight: 700,
    descriptionSize: 16,
    descriptionColor: "#707780",
    descriptionWeight: 400,
    textColor: "#20242A",
    mutedTextColor: "#707780",
    accentColor: "#80C900",
    buttonStyle: "link",
    animationDuration: 360,
  },
  machines: [
    {
      id: "featured-press-brake",
      productId: "",
      productSlug: "electro-hydraulic-servo-cnc-press-brake",
      enabled: true,
      order: 0,
      placement: "primary",
      number: "01",
      technicalLabel: "PRECISION BENDING",
      customName: "Electro-Hydraulic Servo CNC Press Brake",
      customDescription: "High-precision bending with advanced servo control and reliable performance.",
      image: "/_optimized/products/featured-machines/press-brake.webp",
      mobileImage: "",
      imageAlt: "ZYRON electro-hydraulic servo CNC press brake for precision sheet metal bending",
      desktopScale: 0.92,
      desktopX: 20,
      desktopY: 20,
      mobileScale: 0.96,
      mobileX: 0,
      mobileY: 0,
      cardBackground: "/_optimized/products/featured-machines/backgrounds/machinery-card-studio-background.webp",
      cardBackgroundColor: "#E4E7EA",
      buttonLabel: "Discover Machine",
      customHref: "",
      animationEnabled: true,
    },
    {
      id: "featured-fiber-laser",
      productId: "",
      productSlug: "single-table-fiber-laser-cutting-machine",
      enabled: true,
      order: 1,
      placement: "secondary",
      number: "02",
      technicalLabel: "PRECISION CUTTING",
      customName: "Fiber Laser Cutting Machine",
      customDescription: "Efficient and accurate cutting for modern sheet metal manufacturing.",
      image: "/_optimized/products/featured-machines/fiber-laser-cutting-machine.webp",
      mobileImage: "",
      imageAlt: "ZYRON fiber laser cutting machine for precision sheet metal cutting",
      desktopScale: 0.94,
      desktopX: 0,
      desktopY: 24,
      mobileScale: 0.94,
      mobileX: 0,
      mobileY: 0,
      cardBackground: "/_optimized/products/featured-machines/backgrounds/machinery-card-studio-background.webp",
      cardBackgroundColor: "#E4E7EA",
      buttonLabel: "Discover Machine",
      customHref: "",
      animationEnabled: true,
    },
    {
      id: "featured-four-roll",
      productId: "",
      productSlug: "hydraulic-four-roll-plate-rolling-machine",
      enabled: true,
      order: 2,
      placement: "secondary",
      number: "03",
      technicalLabel: "HEAVY-DUTY FORMING",
      customName: "Hydraulic Four-Roll Plate Rolling Machine",
      customDescription: "Controlled plate rolling for demanding industrial forming applications.",
      image: "/_optimized/products/featured-machines/four-roll-plate-rolling-machine.webp",
      mobileImage: "",
      imageAlt: "ZYRON hydraulic four-roll plate rolling machine for industrial metal forming",
      desktopScale: 0.94,
      desktopX: 0,
      desktopY: 26,
      mobileScale: 0.94,
      mobileX: 0,
      mobileY: 0,
      cardBackground: "/_optimized/products/featured-machines/backgrounds/machinery-card-studio-background.webp",
      cardBackgroundColor: "#E4E7EA",
      buttonLabel: "Discover Machine",
      customHref: "",
      animationEnabled: true,
    },
  ],
};

export function normalizeFeaturedMachinesContent(content: FeaturedMachinesContent): FeaturedMachinesContent {
  const machines = [...content.machines]
    .sort((left, right) => left.order - right.order)
    .map((machine, index) => ({
      ...machine,
      order: index,
      placement: index === 0 ? "primary" as const : "secondary" as const,
    }));
  return { ...content, machines };
}

export function ensureFeaturedMachinesNode(document: PageDocument): PageDocument {
  if (document.nodes.some((node) => node.type === "FEATURED_MACHINES")) return document;
  return {
    ...document,
    nodes: [
      ...document.nodes,
      {
        id: "products-featured-machines",
        type: "FEATURED_MACHINES",
        placement: "REPLACE_LEGACY",
        content: structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT) as PageNode["content"],
      },
    ],
  };
}

export type FeaturedMachineProductSource = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  image: string;
  imageAlt?: string;
  published: boolean;
};

export type ResolvedFeaturedMachine = FeaturedMachineSlot & {
  productId: string;
  name: string;
  description: string;
  href: string;
  image: string;
  imageAlt: string;
};

export function resolveFeaturedMachines(
  content: FeaturedMachinesContent,
  products: FeaturedMachineProductSource[],
): ResolvedFeaturedMachine[] {
  return normalizeFeaturedMachinesContent(content).machines.flatMap((slot) => {
    if (!slot.enabled) return [];
    const product = slot.productId
      ? products.find((candidate) => candidate.id === slot.productId)
      : products.find((candidate) => candidate.slug === slot.productSlug);
    if (!product?.published || !product.slug) return [];
    const image = slot.image || product.image;
    if (!image) return [];
    return [{
      ...slot,
      productId: product.id,
      name: slot.customName.trim() || product.name,
      description: slot.customDescription.trim() || product.summary,
      href: slot.customHref ? normalizeProductHref(slot.customHref) : productPublicPath(product.slug),
      image,
      imageAlt: slot.imageAlt.trim() || product.imageAlt?.trim() || product.name,
    }];
  });
}
