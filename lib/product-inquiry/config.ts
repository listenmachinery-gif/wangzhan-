import { z } from "zod";

import type { PageDocument, PageNode } from "@/lib/page-builder/schema";

const shortText = z.string().max(240);
const longText = z.string().max(5_000);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const productInquiryServiceSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  enabled: z.boolean(),
  order: z.number().int().min(0).max(20),
  number: z.string().min(1).max(12),
  title: shortText.min(1),
  description: longText.min(1),
}).strict();

export const productInquiryFieldSchema = z.object({
  label: shortText.min(1),
  placeholder: shortText,
  required: z.boolean(),
}).strict();

export const productInquiryAppearanceSchema = z.object({
  backgroundColor: hexColor,
  surfaceColor: hexColor,
  textColor: hexColor,
  mutedTextColor: hexColor,
  accentColor: hexColor,
  borderColor: hexColor,
  inputColor: hexColor,
  maxWidth: z.number().int().min(960).max(1_920),
  paddingY: z.number().int().min(48).max(180),
  titleSize: z.number().int().min(40).max(72),
  formTitleSize: z.number().int().min(28).max(48),
  bodySize: z.number().int().min(14).max(24),
  cardRadius: z.number().int().min(0).max(32),
}).strict();

export const productInquiryContentSchema = z.object({
  enabled: z.boolean(),
  eyebrow: shortText.min(1),
  headingPrefix: shortText.min(1),
  headingAccent: shortText.min(1),
  headingSuffix: shortText.min(1),
  description: longText.min(1),
  services: z.array(productInquiryServiceSchema).min(1).max(6),
  tipHeading: shortText.min(1),
  tipDescription: longText.min(1),
  formEyebrow: shortText.min(1),
  formHeading: shortText.min(1),
  formDescription: longText.min(1),
  fields: z.object({
    fullName: productInquiryFieldSchema,
    companyName: productInquiryFieldSchema,
    businessEmail: productInquiryFieldSchema,
    countryRegion: productInquiryFieldSchema,
    machineInterest: productInquiryFieldSchema,
    projectRequirements: productInquiryFieldSchema,
  }).strict(),
  machineOptions: z.array(shortText.min(1)).min(1).max(30),
  submitLabel: shortText.min(1),
  privacyText: longText.min(1),
  successMessage: longText.min(1),
  appearance: productInquiryAppearanceSchema,
}).strict().superRefine((content, context) => {
  const ids = new Set(content.services.map((service) => service.id));
  if (ids.size !== content.services.length) {
    context.addIssue({ code: "custom", path: ["services"], message: "Service IDs must be unique." });
  }
});

export type ProductInquiryContent = z.infer<typeof productInquiryContentSchema>;

export const DEFAULT_PRODUCT_INQUIRY_CONTENT: ProductInquiryContent = {
  enabled: true,
  eyebrow: "LET'S BUILD YOUR SOLUTION",
  headingPrefix: "Let's Find the",
  headingAccent: "Right Machine",
  headingSuffix: "for Your Production.",
  description: "Every production requirement is different. Tell us what you manufacture, what materials you process, and what performance you expect. Our engineering team will help identify the right machinery, configuration and production solution for your business.",
  services: [
    { id: "machine-recommendations", enabled: true, order: 0, number: "01", title: "Machine Recommendations", description: "Practical equipment recommendations based on your processing requirements, material specifications and production goals." },
    { id: "engineering-consultation", enabled: true, order: 1, number: "02", title: "Engineering Consultation", description: "Technical guidance on machine capabilities, working dimensions, configurations and optional equipment." },
    { id: "tailored-quotation", enabled: true, order: 2, number: "03", title: "Tailored Quotation", description: "A clear quotation covering machine specifications, configuration, pricing and estimated delivery time." },
    { id: "global-sales-support", enabled: true, order: 3, number: "04", title: "Global Sales Support", description: "Professional assistance throughout the inquiry, order confirmation, delivery and after-sales process." },
  ],
  tipHeading: "FOR A MORE ACCURATE PROPOSAL",
  tipDescription: "Include your material type, processing thickness, working dimensions and expected production volume to help us prepare a more accurate proposal.",
  formEyebrow: "REQUEST A QUOTE",
  formHeading: "Tell Us About Your Project",
  formDescription: "Share a few details with us. Our team will get back to you with a suitable solution.",
  fields: {
    fullName: { label: "Full Name", placeholder: "Your name", required: true },
    companyName: { label: "Company Name", placeholder: "Your company", required: false },
    businessEmail: { label: "Business Email", placeholder: "name@company.com", required: true },
    countryRegion: { label: "Country / Region", placeholder: "Your country or region", required: false },
    machineInterest: { label: "Machine of Interest", placeholder: "Select a machine category", required: true },
    projectRequirements: { label: "Project Requirements", placeholder: "Tell us about your material, thickness, working size or application...", required: true },
  },
  machineOptions: [
    "Shearing Machines",
    "Press Brakes",
    "Laser Cutting Machines",
    "Plate Rolling Machines",
    "Hydraulic Presses",
    "Rectangular Duct Machines",
    "Round Duct Machines",
    "Shredding Machines",
    "Not Sure Yet — Need a Recommendation",
  ],
  submitLabel: "SUBMIT YOUR INQUIRY",
  privacyText: "Your information is confidential and will only be used to respond to your inquiry.",
  successMessage: "Thank you. Your inquiry has been received. Our team will reply soon.",
  appearance: {
    backgroundColor: "#101820",
    surfaceColor: "#1C252C",
    textColor: "#F5F7F8",
    mutedTextColor: "#AEB6BF",
    accentColor: "#80C900",
    borderColor: "#46515A",
    inputColor: "#172129",
    maxWidth: 1680,
    paddingY: 72,
    titleSize: 60,
    formTitleSize: 38,
    bodySize: 18,
    cardRadius: 16,
  },
};

export function normalizeProductInquiryContent(content: ProductInquiryContent): ProductInquiryContent {
  return {
    ...content,
    services: [...content.services]
      .sort((left, right) => left.order - right.order)
      .map((service, index) => ({ ...service, order: index })),
  };
}

export function ensureProductInquiryNode(document: PageDocument): PageDocument {
  const existing = document.nodes.find((node) => node.type === "PRODUCT_INQUIRY" as PageNode["type"]);
  if (existing) {
    const parsed = productInquiryContentSchema.safeParse(existing.content);
    if (!parsed.success) return document;
    return {
      ...document,
      nodes: document.nodes.map((node) => node.id === existing.id
        ? { ...node, content: structuredClone(normalizeProductInquiryContent(parsed.data)) as PageNode["content"] }
        : node),
    };
  }
  return {
    ...document,
    nodes: [...document.nodes, {
      id: "products-inquiry",
      type: "PRODUCT_INQUIRY" as PageNode["type"],
      placement: "REPLACE_LEGACY",
      content: structuredClone(DEFAULT_PRODUCT_INQUIRY_CONTENT) as PageNode["content"],
    }],
  };
}
