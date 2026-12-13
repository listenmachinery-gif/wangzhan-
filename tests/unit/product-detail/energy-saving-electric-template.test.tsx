// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import { PRODUCT_DETAIL_ANCHORS } from "@/lib/product-detail/schema";

const content = createProductDetailDraft({
  productId: "energy-saving-electric-shear",
  slug: "energy-saving-electric-shearing-machine",
  name: "Hydraulic Guillotine Shearing Machine",
  summary: "Reference hydraulic guillotine presentation.",
  description: "Reference hydraulic guillotine description.",
  categoryName: "Shearing Machines",
  image: "/api/media/guillotine-hero",
  imageAlt: "ZYRON hydraulic guillotine shearing machine",
  modules: [],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
});

content.sections.overview.title = "Hydraulic Guillotine Shearing Machine";
content.sections.overview.image = {
  src: "/api/media/guillotine-overview",
  alt: "Hydraulic guillotine overview image",
  caption: "",
};
content.sections["technical-specifications"].title = "Q11G Technical Specifications";
content.sections["technical-specifications"].columns = [
  { key: "model", label: "Model", unit: "" },
  { key: "length", label: "Cutting length", unit: "mm" },
];
content.sections["technical-specifications"].rows = [
  { id: "q11g-row", cells: { model: "Q11G-3×2500", length: "2500" } },
];

afterEach(cleanup);

describe("EnergySavingElectricProductDetailPage", () => {
  it("uses the hydraulic guillotine section layout and renders the Q11G table", () => {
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

    expect(container.querySelector("[data-hydraulic-shear-detail]"))?.toHaveAttribute(
      "data-product-detail-page",
      "energy-saving-electric-shearing-machine",
    );
    expect([...container.querySelectorAll("main > section")].map((section) => section.id)).toEqual(expectedOrder);
    expect(
      within(screen.getByRole("navigation", { name: "Product sections" }))
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(expectedOrder.map((anchor) => `#${anchor}`));
    expect(screen.getByAltText("Hydraulic guillotine overview image")).toHaveAttribute(
      "src",
      "/api/media/guillotine-overview",
    );
    expect(screen.getByRole("table", { name: "Q11G Technical Specifications" })).toBeInTheDocument();
    expect(screen.getByText("Q11G-3×2500")).toBeInTheDocument();
    expect(container.querySelectorAll("#faq details")).toHaveLength(5);
    expect(within(container.querySelector("#related-products") as HTMLElement).getByRole("link", { name: /Small Electric Shearing Machine/i })).toHaveAttribute("href", "/products/small-electric-shearing-machine");
  });
});
