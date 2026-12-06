// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { ApplicationsHub } from "@/components/applications/ApplicationsHub";
import { IndustryDirectory } from "@/components/applications/IndustryDirectory";
import { ProductApplicationDetail } from "@/components/applications/ProductApplicationDetail";
import { SolutionDetail } from "@/components/applications/SolutionDetail";
import type { ApplicationPublicView } from "@/lib/applications/public-view";

function view(template: ApplicationPublicView["document"]["template"] = "PRODUCT_APPLICATION"): ApplicationPublicView {
  return {
    id: "page",
    key: "product:electrical-cabinet:en",
    entityType: template === "APPLICATIONS_HUB" ? "HUB" : template === "INDUSTRY_DIRECTORY" ? "INDUSTRY_DIRECTORY" : template === "SOLUTION_DETAIL" ? "SOLUTION" : "PRODUCT",
    entityId: "electrical-cabinet",
    locale: "en",
    pathname: "/applications/products/electrical-cabinet",
    publishedAt: new Date("2026-12-06T00:00:00.000Z"),
    updatedAt: new Date("2026-12-06T00:00:00.000Z"),
    document: {
      schemaVersion: 1,
      template,
      locale: "en",
      eyebrow: "FINISHED PRODUCT APPLICATION",
      title: template === "INDUSTRY_DIRECTORY" ? "Industries We Engineer For" : template === "APPLICATIONS_HUB" ? "Sheet Metal Manufacturing Applications & Solutions" : template === "SOLUTION_DETAIL" ? "Electrical Cabinet Manufacturing Line & Equipment" : "Electrical Cabinet Fabrication Process & Machines",
      subtitle: "Engineered for what you build.",
      intro: "Explore finished parts, ordered manufacturing processes and verified equipment relationships for industrial production planning.",
      hero: { mediaAssetId: null, src: "/products/application-fallback.jpg", mobileSrc: null, alt: "Industrial sheet metal manufacturing application", caption: "", focalPoint: { x: 50, y: 50 }, fit: "cover" },
      sections: [
        { id: "stats", type: "STAT_STRIP", eyebrow: "", title: "A Unified Manufacturing Data System", description: "", visible: true, order: 0, layoutVariant: "STANDARD", theme: "LIGHT", items: [
          { id: "industries", title: "22 Industries", description: "Complete industry system", imageSrc: null, imageAlt: "", href: null, label: "", metadata: {} },
        ] },
        { id: "industries", type: "CARD_GRID", eyebrow: "", title: "Featured Industries", description: "", visible: true, order: 1, layoutVariant: "FEATURED", theme: "LIGHT", items: [
          { id: "electrical", title: "Electrical Equipment & Power Distribution", description: "Cabinets and enclosures", imageSrc: "/products/application-fallback.jpg", imageAlt: "Electrical equipment", href: "/applications/industries/electrical-equipment", label: "View applications", metadata: {} },
          { id: "hvac", title: "HVAC & Ventilation", description: "Duct and air systems", imageSrc: "/products/application-fallback.jpg", imageAlt: "HVAC systems", href: "/applications/industries/hvac", label: "View applications", metadata: {} },
        ] },
        { id: "route", type: "PROCESS_ROUTE", eyebrow: "", title: "Manufacturing Route", description: "", visible: true, order: 2, layoutVariant: "STANDARD", theme: "LIGHT", items: [
          { id: "cut", title: "Laser Cutting", description: "Cut blanks", imageSrc: null, imageAlt: "", href: "/applications/processes/laser-cutting", label: "", metadata: { position: 1 } },
          { id: "bend", title: "Press Brake Bending", description: "Form panels", imageSrc: null, imageAlt: "", href: "/applications/processes/press-brake-bending", label: "", metadata: { position: 2 } },
        ] },
      ],
      faqs: [{ id: "faq", question: "How is the process route selected?", answer: "The route depends on the material, geometry, tolerances and production requirements.", enabled: true, order: 0 }],
      cta: { title: "Discuss your manufacturing application", description: "Share the part and production requirements with the engineering team.", primary: { label: "Talk to an Engineer", href: "/contact" }, secondary: { label: "Explore Processes", href: "/applications/processes" } },
      seo: { title: "Electrical Cabinet Fabrication Process & Machines", description: "Explore electrical cabinet fabrication process routes and verified equipment relationships for production planning.", canonical: "/applications/products/electrical-cabinet", openGraphTitle: "Electrical Cabinet Fabrication Process & Machines", openGraphDescription: "Explore electrical cabinet fabrication process routes and verified equipment relationships for production planning.", openGraphMediaId: null, robotsIndex: true, primaryKeyword: "electrical cabinet fabrication" },
      provenance: { sourceVersion: "1", sourceIndustryIds: ["IND-01"], sourceMembershipIds: ["membership"], processCodes: ["L", "B"], engineeringReviewRequired: true },
    },
    sections: [],
    faqs: [{ id: "faq", question: "How is the process route selected?", answer: "The route depends on the material, geometry, tolerances and production requirements.", enabled: true, order: 0 }],
    memberships: [{
      id: "membership",
      industry: { id: "IND-01", nameEn: "Electrical Equipment", slug: "electrical-equipment" },
      sourceNameEn: "Electrical Cabinet",
      material: "Mild steel",
      steps: [
        { id: "step-2", stageOrder: 2, alternativeOption: 1, processCode: "B", name: "Press Brake Bending", description: "Form panels" },
        { id: "step-1", stageOrder: 1, alternativeOption: 1, processCode: "L", name: "Laser Cutting", description: "Cut blanks" },
      ],
    }],
    verifiedEquipment: [{ id: "machine", name: "CNC Press Brake", processCode: "B", catalogHref: "/products/electro-hydraulic-servo-cnc-press-brake", catalogProductName: "Electro-Hydraulic Servo CNC Press Brake", catalogModelName: "WE67K" }],
    breadcrumbs: [{ name: "Home", href: "/" }, { name: "Applications", href: "/applications" }, { name: "Electrical Cabinet", href: "/applications/products/electrical-cabinet" }],
  };
}

describe("applications public templates", () => {
  afterEach(cleanup);

  it("renders the hub with one main landmark, one H1 and valid calls to action", () => {
    render(<ApplicationsHub view={view("APPLICATIONS_HUB")} />);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getAllByRole("link", { name: "Talk to an Engineer" })).toEqual(expect.arrayContaining([expect.objectContaining({ href: expect.stringContaining("/contact") })]));
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
  });

  it("filters an industry directory with a keyboard-accessible search control", async () => {
    const user = userEvent.setup();
    render(<IndustryDirectory view={view("INDUSTRY_DIRECTORY")} />);
    const search = screen.getByRole("searchbox", { name: "Search industries" });
    await user.click(search);
    await user.keyboard("hvac");
    expect(screen.getByRole("link", { name: /HVAC & Ventilation/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Electrical Equipment/i })).not.toBeInTheDocument();
    expect(screen.getByText("1 result")).toBeInTheDocument();
  });

  it("renders product routes in stage order and only verified catalogue machines", () => {
    render(<ProductApplicationDetail view={view()} />);
    const route = screen.getByRole("list", { name: "Manufacturing route for Electrical Cabinet" });
    expect(within(route).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      expect.stringContaining("Laser Cutting"),
      expect.stringContaining("Press Brake Bending"),
    ]);
    expect(screen.getByRole("link", { name: /Electro-Hydraulic Servo CNC Press Brake/i })).toHaveAttribute("href", "/products/electro-hydraulic-servo-cnc-press-brake");
    expect(screen.getByText(/Unverified candidates are not presented as ZYRON sold models/i)).toBeInTheDocument();
  });

  it("renders an illustrative solution disclaimer and ordered process stations", () => {
    render(<SolutionDetail view={view("SOLUTION_DETAIL")} />);
    expect(screen.getByText(/illustrative and requires engineering review/i)).toBeInTheDocument();
    const stations = screen.getByRole("list", { name: "Process flow stations" });
    expect(within(stations).getAllByRole("listitem")[0]).toHaveTextContent("Laser Cutting");
    expect(within(stations).getAllByRole("listitem")[1]).toHaveTextContent("Press Brake Bending");
  });
});
