import { describe, expect, it } from "vitest";

import type { ApplicationContentDocument } from "@/lib/applications/content-schema";
import {
  buildApplicationPublicView,
  buildApplicationSeoMetadata,
  type ApplicationPublicContext,
} from "@/lib/applications/public-view";
import { parsePublishedApplicationPage } from "@/lib/applications/public-repository";
import { buildApplicationStructuredData } from "@/lib/applications/structured-data";

function content(overrides: Partial<ApplicationContentDocument> = {}): ApplicationContentDocument {
  return {
    schemaVersion: 1,
    template: "PRODUCT_APPLICATION",
    locale: "en",
    eyebrow: "FINISHED PRODUCT APPLICATION",
    title: "Electrical Cabinet Fabrication Process & Machines",
    subtitle: "From finished part to reviewed production route",
    intro: "Review every supplied industry membership and the ordered manufacturing route before verified equipment selection.",
    hero: {
      mediaAssetId: null,
      src: "/products/applications/electrical-cabinet.webp",
      mobileSrc: null,
      alt: "Electrical cabinet sheet metal manufacturing application",
      caption: "",
      focalPoint: { x: 50, y: 50 },
      fit: "cover",
    },
    sections: [
      { id: "hidden", type: "INTRO", eyebrow: "", title: "Hidden", description: "", visible: false, order: 0, layoutVariant: "STANDARD", theme: "LIGHT", items: [] },
      { id: "route", type: "PROCESS_ROUTE", eyebrow: "", title: "Ordered Manufacturing Process", description: "", visible: true, order: 2, layoutVariant: "STANDARD", theme: "LIGHT", items: [] },
      { id: "overview", type: "INTRO", eyebrow: "", title: "Product Overview", description: "", visible: true, order: 1, layoutVariant: "STANDARD", theme: "LIGHT", items: [] },
    ],
    faqs: [
      { id: "faq-2", question: "What determines the manufacturing route?", answer: "Material, geometry, tolerances and production volume determine the reviewed route.", enabled: true, order: 2 },
      { id: "faq-hidden", question: "Should this be hidden from the page?", answer: "This answer is disabled and must not be rendered on the public page.", enabled: false, order: 0 },
      { id: "faq-1", question: "Is every equipment candidate shown?", answer: "Only candidates linked to verified catalogue equipment may be displayed publicly.", enabled: true, order: 1 },
    ],
    cta: {
      title: "Discuss your manufacturing application",
      description: "Share the finished part, material and production requirements with the engineering team.",
      primary: { label: "Talk to an Engineer", href: "/contact" },
      secondary: { label: "Explore Processes", href: "/applications/processes" },
    },
    seo: {
      title: "Electrical Cabinet Fabrication Process & Machines",
      description: "Explore electrical cabinet fabrication processes, ordered manufacturing routes and verified machine relationships for production planning.",
      canonical: "/applications/products/electrical-cabinet",
      openGraphTitle: "Electrical Cabinet Fabrication Process & Machines",
      openGraphDescription: "Explore electrical cabinet fabrication processes, ordered manufacturing routes and verified machine relationships for production planning.",
      openGraphMediaId: null,
      robotsIndex: true,
      primaryKeyword: "electrical cabinet fabrication process",
    },
    provenance: {
      sourceVersion: "1.0.0",
      sourceIndustryIds: ["IND-01", "IND-02"],
      sourceMembershipIds: ["membership-a", "membership-b"],
      processCodes: ["L", "B"],
      engineeringReviewRequired: true,
    },
    ...overrides,
  };
}

const publishedRow = {
  id: "document-1",
  key: "product:electrical-cabinet:en",
  entityType: "PRODUCT" as const,
  entityId: "product-electrical-cabinet",
  locale: "en",
  pathname: "/applications/products/electrical-cabinet",
  status: "PUBLISHED" as const,
  publishedAt: new Date("2026-12-06T00:00:00.000Z"),
  updatedAt: new Date("2026-12-06T01:00:00.000Z"),
  publishedContent: content(),
};

const context: ApplicationPublicContext = {
  memberships: [
    {
      id: "membership-b",
      industry: { id: "IND-02", nameEn: "Data Centers", slug: "data-centers" },
      sourceNameEn: "Electrical Cabinet",
      material: "Stainless steel",
      steps: [
        { id: "step-b2", stageOrder: 2, alternativeOption: 1, processCode: "B", name: "Bending", description: "Form the cabinet panels." },
        { id: "step-b1", stageOrder: 1, alternativeOption: 1, processCode: "L", name: "Laser Cutting", description: "Cut the cabinet blanks." },
      ],
    },
    {
      id: "membership-a",
      industry: { id: "IND-01", nameEn: "Electrical Enclosures", slug: "electrical-enclosures" },
      sourceNameEn: "Electrical Cabinet",
      material: "Mild steel",
      steps: [{ id: "step-a1", stageOrder: 1, alternativeOption: 1, processCode: "S", name: "Shearing", description: "Prepare sheet blanks." }],
    },
  ],
  verifiedEquipment: [
    { id: "verified", name: "CNC Press Brake", processCode: "B", catalogHref: "/products/electro-hydraulic-servo-cnc-press-brake", catalogProductName: "Electro-Hydraulic Servo CNC Press Brake", catalogModelName: "WE67K" },
  ],
};

describe("applications public view", () => {
  it("parses published snapshots only and rejects draft or invalid snapshots", () => {
    expect(parsePublishedApplicationPage(publishedRow)).toMatchObject({ entityType: "PRODUCT", document: content() });
    expect(parsePublishedApplicationPage({ ...publishedRow, status: "DRAFT" })).toBeNull();
    expect(parsePublishedApplicationPage({ ...publishedRow, publishedContent: null })).toBeNull();
    expect(parsePublishedApplicationPage({ ...publishedRow, publishedContent: { invalid: true } })).toBeNull();
  });

  it("preserves every industry membership and orders each membership process route", () => {
    const page = parsePublishedApplicationPage(publishedRow)!;
    const view = buildApplicationPublicView(page, context);

    expect(view.memberships.map((entry) => entry.id)).toEqual(["membership-b", "membership-a"]);
    expect(view.memberships[0].steps.map((step) => step.id)).toEqual(["step-b1", "step-b2"]);
    expect(view.memberships[1].steps.map((step) => step.id)).toEqual(["step-a1"]);
    expect(view.sections.map((section) => section.id)).toEqual(["overview", "route"]);
    expect(view.faqs.map((faq) => faq.id)).toEqual(["faq-1", "faq-2"]);
  });

  it("exposes verified catalogue mappings only", () => {
    const page = parsePublishedApplicationPage(publishedRow)!;
    const unsafeContext: ApplicationPublicContext = {
      ...context,
      verifiedEquipment: [
        ...context.verifiedEquipment,
        { id: "draft", name: "Unverified Candidate", processCode: "B", catalogHref: null, catalogProductName: null, catalogModelName: null },
      ],
    };
    const view = buildApplicationPublicView(page, unsafeContext);
    expect(view.verifiedEquipment).toEqual(context.verifiedEquipment);
    expect(JSON.stringify(view)).not.toContain("Unverified Candidate");
  });

  it("keeps application and catalogue canonicals separate and builds SEO metadata", () => {
    const page = parsePublishedApplicationPage(publishedRow)!;
    const metadata = buildApplicationSeoMetadata(page);
    expect(metadata.alternates).toEqual({ canonical: "/applications/products/electrical-cabinet" });
    expect(metadata.alternates).not.toEqual({ canonical: "/products/electrical-cabinet" });
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(metadata.openGraph).toMatchObject({ url: "/applications/products/electrical-cabinet" });
  });

  it("builds ordered absolute breadcrumbs, page schema and FAQ schema", () => {
    const page = parsePublishedApplicationPage(publishedRow)!;
    const schemas = buildApplicationStructuredData(buildApplicationPublicView(page, context));
    const breadcrumb = schemas.find((entry) => entry["@type"] === "BreadcrumbList")!;
    expect(breadcrumb.itemListElement).toEqual([
      expect.objectContaining({ position: 1, name: "Home", item: "https://www.zyroncnc.com/" }),
      expect.objectContaining({ position: 2, name: "Applications", item: "https://www.zyroncnc.com/applications" }),
      expect.objectContaining({ position: 3, name: content().title, item: "https://www.zyroncnc.com/applications/products/electrical-cabinet" }),
    ]);
    expect(schemas.map((entry) => entry["@type"])).toEqual(expect.arrayContaining(["WebPage", "FAQPage"]));
  });
});
