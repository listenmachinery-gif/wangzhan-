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
  image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp",
  imageAlt: "ZYRON hydraulic guillotine shearing machine",
  modules: [{ type: "TECHNICAL", data: { columns: [{ key: "model", label: "Model" }, { key: "length", label: "Cutting length", unit: "mm" }], rows: [{ model: "QC11Y-6×3200", length: "3200" }] } }],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
}));

afterEach(cleanup);

describe("HydraulicGuillotineProductDetailPage", () => {
  it("renders Product Details before Core Advantages in the specialized section and navigation order", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);

    expect(container.querySelector("[data-hydraulic-guillotine-detail]")).toBeTruthy();
    const expectedOrder = [
      "overview",
      "product-details",
      "core-advantages",
      ...PRODUCT_DETAIL_ANCHORS.slice(3),
    ];
    expect([...container.querySelectorAll("main > section")].map((section) => section.id)).toEqual(expectedOrder);
    expect(within(screen.getByRole("navigation", { name: "Product sections" })).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(expectedOrder.map((anchor) => `#${anchor}`));
    expect(screen.getByRole("heading", { level: 1, name: "Hydraulic Guillotine Shearing Machine" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Flexible Machine Upgrades" })).toBeInTheDocument();
  });

  it("renders the Product Details imagery as two rows of three cards with a single-line image caption", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);

    const cards = container.querySelectorAll("[data-product-detail-feature-card]");
    expect(cards).toHaveLength(6);
    expect([...cards].every((card) => card.querySelector("img") && card.querySelector("figcaption") && card.querySelector("h3"))).toBe(true);
    expect([...cards].every((card) => !card.querySelector("p"))).toBe(true);
    expect([...cards].every((card) => card.querySelector("[data-product-detail-image]")?.className.includes("aspect-[4/3]"))).toBe(true);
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
