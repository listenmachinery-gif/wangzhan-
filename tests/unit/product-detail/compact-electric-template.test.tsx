// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import { PRODUCT_DETAIL_ANCHORS } from "@/lib/product-detail/schema";

const content = createProductDetailDraft({
  productId: "compact-electric-shear",
  slug: "compact-electric-shearing-machine",
  name: "Energy-Saving Electric Shearing Machine",
  summary: "Reference energy-saving electric shear presentation.",
  description: "Reference energy-saving electric shear description.",
  categoryName: "Shearing Machines",
  image: "/api/media/energy-saving-hero",
  imageAlt: "ZYRON energy-saving electric shearing machine",
  modules: [],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
});

content.sections.overview.title = "Small Electric Shearing Machine";
content.sections["core-advantages"].title = "Why Choose a Hydraulic Guillotine Shear?";
content.sections.overview.image = {
  src: "/api/media/energy-saving-overview",
  alt: "Energy-saving electric shear overview image",
  caption: "",
};
content.sections["technical-specifications"].title = "Small Electric Shear Technical Specifications";
content.sections["technical-specifications"].columns = [
  { key: "model", label: "Model", unit: "" },
  { key: "length", label: "Cutting length", unit: "mm" },
];
content.sections["technical-specifications"].rows = [
  { id: "compact-row", cells: { model: "Q11G-2×600", length: "600" } },
];

afterEach(cleanup);

describe("CompactElectricProductDetailPage", () => {
  it("uses the energy-saving page presentation and renders the compact machine table", () => {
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

    expect(container.querySelector("[data-hydraulic-shear-detail]")).toHaveAttribute(
      "data-product-detail-page",
      "compact-electric-shearing-machine",
    );
    expect([...container.querySelectorAll("main > section")].map((section) => section.id)).toEqual(expectedOrder);
    expect(
      within(screen.getByRole("navigation", { name: "Product sections" }))
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(expectedOrder.map((anchor) => `#${anchor}`));
    expect(screen.getByAltText("Energy-saving electric shear overview image")).toHaveAttribute(
      "src",
      "/api/media/energy-saving-overview",
    );
    expect(screen.getByRole("table", { name: "Small Electric Shear Technical Specifications" })).toBeInTheDocument();
    expect(screen.getByText("Q11G-2×600")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Small Electric Shearing Machine" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Why Choose a Small Electric Shearing Machine?" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Why Choose a Hydraulic Guillotine Shear?" })).not.toBeInTheDocument();
    expect(container.querySelector("script[data-webpage-schema]")?.textContent).toContain(
      "https://www.zyroncnc.com/products/small-electric-shearing-machine",
    );
    expect(container.querySelector("script[data-breadcrumb-schema]")?.textContent).not.toContain(
      "https://www.zyroncnc.com/products/compact-electric-shearing-machine",
    );
    expect(container.querySelectorAll("#faq details")).toHaveLength(5);
    expect(within(container.querySelector("#related-products") as HTMLElement).getByRole("link", { name: /Foot Operated Shearing Machine/i })).toHaveAttribute("href", "/products/foot-shear");
  });
});
