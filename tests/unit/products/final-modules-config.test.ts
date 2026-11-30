import { describe, expect, it } from "vitest";

import {
  DEFAULT_ENGINEERING_SUPPORT_CONTENT,
  engineeringSupportContentSchema,
  ensureEngineeringSupportNode,
  normalizeEngineeringSupportContent,
} from "@/lib/engineering-support/config";
import {
  DEFAULT_PRODUCT_INQUIRY_CONTENT,
  ensureProductInquiryNode,
  normalizeProductInquiryContent,
  productInquiryContentSchema,
} from "@/lib/product-inquiry/config";
import type { PageDocument } from "@/lib/page-builder/schema";

const baseDocument: PageDocument = {
  schemaVersion: 1,
  renderMode: "REPLACE_LEGACY",
  nodes: [{ id: "existing", type: "HEADING", content: { text: "Keep me", level: 2 } }],
};

describe("Products final module content", () => {
  it("ships the approved English defaults with the preceding module title scale", () => {
    expect(engineeringSupportContentSchema.parse(DEFAULT_ENGINEERING_SUPPORT_CONTENT)).toMatchObject({
      sectionNumber: "05",
      eyebrow: "ENGINEERING & SUPPORT",
      heading: "Confidence Beyond the Machine.",
      appearance: { titleSize: 60 },
    });
    expect(DEFAULT_ENGINEERING_SUPPORT_CONTENT.services.map((service) => service.title)).toEqual([
      "Quality Control",
      "Custom Configuration",
      "Technical Support",
      "Spare Parts",
    ]);

    expect(productInquiryContentSchema.parse(DEFAULT_PRODUCT_INQUIRY_CONTENT)).toMatchObject({
      eyebrow: "LET'S BUILD YOUR SOLUTION",
      headingPrefix: "Let's Find the",
      headingAccent: "Right Machine",
      headingSuffix: "for Your Production.",
      formHeading: "Tell Us About Your Project",
      appearance: { titleSize: 60 },
    });
    expect(DEFAULT_PRODUCT_INQUIRY_CONTENT.machineOptions).toHaveLength(9);
  });

  it("normalizes service order without dropping administrator edits", () => {
    const engineering = structuredClone(DEFAULT_ENGINEERING_SUPPORT_CONTENT);
    engineering.services[0].title = "Verified Quality";
    engineering.services.reverse().forEach((service, index) => { service.order = index; });
    expect(normalizeEngineeringSupportContent(engineering).services[3].title).toBe("Verified Quality");

    const inquiry = structuredClone(DEFAULT_PRODUCT_INQUIRY_CONTENT);
    inquiry.services[0].title = "Application Review";
    inquiry.services.reverse().forEach((service, index) => { service.order = index; });
    expect(normalizeProductInquiryContent(inquiry).services[3].title).toBe("Application Review");
  });

  it("adds each module once after existing content and preserves the existing document", () => {
    const withEngineering = ensureEngineeringSupportNode(baseDocument);
    const withBoth = ensureProductInquiryNode(withEngineering);
    const repeated = ensureProductInquiryNode(ensureEngineeringSupportNode(withBoth));

    expect(repeated.nodes[0]).toEqual(baseDocument.nodes[0]);
    expect(repeated.nodes.filter((node) => node.type === "PRODUCT_ENGINEERING_SUPPORT")).toHaveLength(1);
    expect(repeated.nodes.filter((node) => node.type === "PRODUCT_INQUIRY")).toHaveLength(1);
    expect(repeated.nodes.slice(-2).map((node) => node.type)).toEqual([
      "PRODUCT_ENGINEERING_SUPPORT",
      "PRODUCT_INQUIRY",
    ]);
  });
});
