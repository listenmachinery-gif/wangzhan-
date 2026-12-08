// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { upgradeHydraulicGuillotineProductDetailContent } from "@/lib/product-detail/hydraulic-guillotine-content";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import { PRODUCT_DETAIL_ANCHORS } from "@/lib/product-detail/schema";

const content = upgradeHydraulicGuillotineProductDetailContent(createProductDetailDraft({
  productId: "hydraulic-guillotine",
  slug: "hydraulic-guillotine-shear",
  name: "Hydraulic Guillotine Shearing Machine",
  summary: "Verified hydraulic guillotine shear.",
  description: "Verified product description.",
  categoryName: "Shearing Machines",
  image: "/products/shearing/hydraulic-guillotine-shearing-machine-transparent.png",
  imageAlt: "ZYRON hydraulic guillotine shearing machine",
  modules: [{ type: "TECHNICAL", data: { columns: [{ key: "model", label: "Model" }, { key: "length", label: "Cutting length", unit: "mm" }], rows: [{ model: "QC11Y-6×3200", length: "3200" }] } }],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
}));

afterEach(cleanup);

describe("HydraulicGuillotineProductDetailPage", () => {
  it("renders the specialized reference layout with the original eight anchors", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);

    expect(container.querySelector("[data-hydraulic-guillotine-detail]")).toBeTruthy();
    expect(PRODUCT_DETAIL_ANCHORS.map((anchor) => container.querySelector(`#${anchor}`)?.id)).toEqual(PRODUCT_DETAIL_ANCHORS);
    expect(within(screen.getByRole("navigation", { name: "Product sections" })).getAllByRole("link")).toHaveLength(8);
    expect(screen.getByRole("heading", { level: 1, name: "Hydraulic Guillotine Shearing Machine" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Flexible Machine Upgrades" })).toBeInTheDocument();
  });

  it("renders editable media and preserves the real specification values", () => {
    render(<ProductDetailPageTemplate content={content} />);

    expect(screen.getAllByAltText("ZYRON hydraulic guillotine shearing machine").length).toBeGreaterThan(1);
    expect(screen.getByAltText("Mild steel sheets")).toBeInTheDocument();
    const table = screen.getByRole("table", { name: "Hydraulic Guillotine Shear Technical Parameters" });
    expect(within(table).getByRole("rowheader", { name: "QC11Y-6×3200" })).toBeInTheDocument();
    expect(within(table).getByRole("cell", { name: "3200" })).toBeInTheDocument();
  });

  it("uses the working quote form and CMS media paths", () => {
    const cms = structuredClone(content);
    cms.hero.image = "/api/media/hydraulic-hero";
    cms.sections.overview.image.src = "/api/media/hydraulic-overview";
    render(<ProductDetailPageTemplate content={cms} />);

    expect(screen.getAllByAltText("ZYRON hydraulic guillotine shearing machine")[0]).toHaveAttribute("src", "/api/media/hydraulic-hero");
    expect(screen.getByRole("form", { name: "Request a quote for Hydraulic Guillotine Shearing Machine" })).toBeInTheDocument();
  });
});
