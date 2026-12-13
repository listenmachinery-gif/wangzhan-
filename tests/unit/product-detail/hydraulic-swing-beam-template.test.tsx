// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import { PRODUCT_DETAIL_ANCHORS } from "@/lib/product-detail/schema";

const content = createProductDetailDraft({
  productId: "hydraulic-swing-beam",
  slug: "hydraulic-swing-beam-shear",
  name: "Hydraulic Swing Beam Shearing Machine",
  summary: "Verified hydraulic swing beam shear.",
  description: "Verified swing beam product description.",
  categoryName: "Shearing Machines",
  image: "/api/media/swing-beam-hero",
  imageAlt: "ZYRON hydraulic swing beam shearing machine",
  modules: [],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
});

content.sections.overview.title = "Editable Swing Beam Overview";
content.sections.overview.highlights.push({
  label: "Working range",
  value: "Legacy overview detail that must stay hidden.",
});
content.sections.overview.image = {
  src: "/api/media/swing-beam-overview",
  alt: "Editable swing beam overview image",
  caption: "",
};
content.sections["core-advantages"].title = "Why Choose a Hydraulic Guillotine Shear?";
content.sections["core-advantages"].items[0] = {
  ...content.sections["core-advantages"].items[0],
  image: "/api/media/swing-beam-advantage",
  imageAlt: "Editable swing beam advantage image",
};
content.sections["material-versatility"] = {
  eyebrow: "EXISTING MATERIAL MODULE",
  title: "Existing Swing Beam Materials",
  description: "Keep the existing material copy and presentation.",
  items: [{
    id: "existing-mild-steel",
    material: "Existing Mild Steel",
    capability: "Existing verified cutting capability.",
    limitations: "Existing model selection limitation.",
    verified: true,
    image: "/api/media/existing-material-image",
    imageAlt: "Existing material image",
  }],
  note: "Existing material note remains unchanged.",
};

afterEach(cleanup);

describe("HydraulicSwingBeamProductDetailPage", () => {
  it("uses the complete hydraulic guillotine section presentation", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);
    const expectedOrder = [
      "overview",
      "product-details",
      "core-advantages",
      ...PRODUCT_DETAIL_ANCHORS.slice(3, -1),
      "faq",
      "related-products",
      "request-a-quote",
    ];
    const materialSection = container.querySelector("#material-versatility");

    expect(container.querySelector("[data-hydraulic-shear-detail]"))?.toHaveAttribute(
      "data-product-detail-page",
      "hydraulic-swing-beam-shear",
    );
    expect([...container.querySelectorAll("main > section")].map((section) => section.id)).toEqual(expectedOrder);
    expect(
      within(screen.getByRole("navigation", { name: "Product sections" }))
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(expectedOrder.map((anchor) => `#${anchor}`));

    expect(screen.getByRole("heading", { name: "Editable Swing Beam Overview" })).toBeInTheDocument();
    const advantagesHeading = screen.getByRole("heading", { name: "Why Choose a Hydraulic Guillotine Shear?" });
    expect(within(advantagesHeading).getByText("Hydraulic Guillotine Shear?")).toHaveClass("text-[#68AA00]");
    expect(within(container.querySelector("#overview") as HTMLElement).queryByText("Working range")).not.toBeInTheDocument();
    expect(screen.getByAltText("Editable swing beam overview image")).toHaveAttribute("src", "/api/media/swing-beam-overview");
    expect(screen.getByAltText("Editable swing beam advantage image")).toHaveAttribute("src", "/api/media/swing-beam-advantage");

    expect(materialSection).toHaveClass("relative", "isolate", "overflow-hidden");
    expect(within(materialSection as HTMLElement).getByRole("heading", { name: "Existing Swing Beam Materials" })).toBeInTheDocument();
    expect(within(materialSection as HTMLElement).getByText("Existing Mild Steel")).toBeInTheDocument();
    expect(within(materialSection as HTMLElement).getByText("Existing verified cutting capability.")).toBeInTheDocument();
    expect(within(materialSection as HTMLElement).getByText("Existing material note remains unchanged.")).toBeInTheDocument();
    expect(materialSection?.querySelector("article")).toHaveClass("grid", "rounded-2xl");
    expect(within(materialSection as HTMLElement).getByAltText("Existing material image")).toHaveAttribute(
      "src",
      "/api/media/existing-material-image",
    );
    expect(container.querySelectorAll("#faq details")).toHaveLength(5);
    expect(within(container.querySelector("#related-products") as HTMLElement).getByRole("link", { name: /Hydraulic Guillotine Shearing Machine/i })).toHaveAttribute("href", "/products/hydraulic-guillotine-shear");
  });
});
