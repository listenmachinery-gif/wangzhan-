import { categoryInquiryContentSchema } from "@/lib/category-page/schemas";
import type { CategoryInquiryContent } from "@/lib/category-page/types";
import { pageDocumentSchema, pageNodeSchema, type PageDocument, type PageNode } from "@/lib/page-builder/schema";

export const SHEARING_INQUIRY_NODE_ID = "category-inquiry";

export function createShearingInquiryContent(): CategoryInquiryContent {
  return categoryInquiryContentSchema.parse({
    enabled: true,
    anchorId: "get-a-quote",
    navigationLabel: "Request a Quote",
    showInNavigation: true,
    eyebrow: "REQUEST A QUOTE",
    title: "Tell Us About Your Shearing Requirements.",
    description: "Share your material, cutting thickness, required cutting length and production goals. Our engineering team will review the application and recommend a suitable shearing machine configuration.",
    services: [
      { id: "machine-selection", title: "Machine Selection", description: "Application-based shearing machine guidance." },
      { id: "capacity-review", title: "Cutting Capacity Review", description: "Material, thickness and cutting-length evaluation." },
      { id: "configuration", title: "Configuration Support", description: "Controls, backgauge and optional equipment review." },
      { id: "quotation", title: "Detailed Quotation", description: "A clear commercial scope after technical confirmation." },
    ],
    submitLabel: "Request a Quote",
    successMessage: "Thank you. Our team will review your shearing requirements and reply soon.",
    fallbackHref: "/contact?category=shearing-machines",
  });
}

export function createShearingInquiryNode(): PageNode {
  return pageNodeSchema.parse({
    id: SHEARING_INQUIRY_NODE_ID,
    type: "CATEGORY_INQUIRY",
    content: createShearingInquiryContent(),
    style: { backgroundColor: "#202328", textColor: "#FFFFFF", paddingY: 104 },
  });
}

/** Keeps one editable inquiry module and positions it immediately after Industry Applications. */
export function ensureShearingInquiryModule(document: PageDocument): PageDocument {
  const existing = document.nodes.find((node) => node.type === "CATEGORY_INQUIRY");
  const inquiry = existing ?? createShearingInquiryNode();
  const remaining = document.nodes.filter((node) => node.type !== "CATEGORY_INQUIRY");
  const applicationsIndex = remaining.findIndex((node) => node.type === "CATEGORY_APPLICATIONS");
  const insertionIndex = applicationsIndex >= 0 ? applicationsIndex + 1 : remaining.length;

  return pageDocumentSchema.parse({
    ...document,
    nodes: [
      ...remaining.slice(0, insertionIndex),
      inquiry,
      ...remaining.slice(insertionIndex),
    ],
  });
}
