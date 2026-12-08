// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import { PRODUCT_DETAIL_ANCHORS } from "@/lib/product-detail/schema";

const content = createProductDetailDraft({
  productId: "machine-1",
  slug: "precision-machine",
  name: "Precision Machine",
  summary: "A verified production machine.",
  description: "Verified product overview.",
  categoryName: "Industrial Machines",
  image: "/products/precision-machine.png",
  imageAlt: "ZYRON Precision Machine",
  modules: [
    { type: "OVERVIEW", data: { eyebrow: "OVERVIEW", title: "Machine Overview", paragraphs: ["Product-specific working principle."] } },
    { type: "ADVANTAGES", data: { eyebrow: "ADVANTAGES", title: "Core Advantages", items: [{ title: "Rigid frame", text: "Verified construction." }] } },
    { type: "DETAIL_GALLERY", data: { eyebrow: "DETAILS", title: "Product Details", items: [{ image: "/products/detail.png", alt: "Machine detail", title: "Machine frame", text: "Visible structural detail." }] } },
    { type: "MATERIAL_GUIDANCE", data: { eyebrow: "MATERIALS", title: "Material Versatility", paragraphs: ["Use within rated capacity."], materials: ["Mild steel"], note: "Confirm the selected model." } },
    { type: "TECHNICAL", data: { eyebrow: "SPECIFICATIONS", title: "Technical Specifications", paragraphs: ["Verified model data."], columns: [{ key: "model", label: "Model" }, { key: "length", label: "Working length", unit: "mm" }], rows: [{ model: "PM-3200", length: "3200" }] } },
    { type: "OPTION_CAROUSEL", data: { eyebrow: "OPTIONS", title: "Optional Configurations", items: [{ image: "/products/guard.png", alt: "Safety guard", title: "Safety guard", text: "Optional guard." }] } },
    { type: "APPLICATIONS", data: { eyebrow: "APPLICATIONS", title: "Industry Applications", items: [{ title: "Cabinets", text: "Cabinet panel production." }] } },
    { type: "CTA", data: { eyebrow: "REQUEST A QUOTE", title: "Discuss Your Project", paragraphs: ["Share your requirements."], primaryCta: { label: "Request a Quote", href: "#request-a-quote" } } },
  ],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
});

afterEach(cleanup);

describe("ProductDetailPageTemplate", () => {
  it("server-renders one hero and exactly eight navigable product sections", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);

    expect(screen.getByRole("heading", { level: 1, name: "Precision Machine" })).toBeInTheDocument();
    const navigation = screen.getByRole("navigation", { name: "Product sections" });
    expect(within(navigation).getAllByRole("link")).toHaveLength(8);
    expect(PRODUCT_DETAIL_ANCHORS.map((anchor) => container.querySelector(`#${anchor}`)?.id)).toEqual(PRODUCT_DETAIL_ANCHORS);
    expect(container.querySelectorAll("main > section")).toHaveLength(8);
    expect(container.querySelector("header")).toHaveClass("bg-white");
    expect(container.querySelector("header img[data-product-hero-background]")).toHaveAttribute("src", expect.stringContaining("product-detail-hero-background"));
    expect(container.querySelector("[data-product-hero-tagline]")).toHaveTextContent("Industrial Machines");
    expect(container.querySelector("[data-product-hero-benefits]")).toBeInTheDocument();
    expect([...container.querySelectorAll("main > section")].every((section) => section.classList.contains("bg-white"))).toBe(true);
  });

  it("renders an accessible specification table without changing source values or units", () => {
    render(<ProductDetailPageTemplate content={content} />);
    const table = screen.getByRole("table", { name: "Technical Specifications" });
    expect(within(table).getByRole("columnheader", { name: "Working length (mm)" })).toBeInTheDocument();
    expect(within(table).getByRole("rowheader", { name: "PM-3200" })).toBeInTheDocument();
    expect(within(table).getByRole("cell", { name: "3200" })).toBeInTheDocument();
  });

  it("binds the real quote form to the product and emits Product and BreadcrumbList JSON-LD", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);
    const form = screen.getByRole("form", { name: "Request a quote for Precision Machine" });
    expect(within(form).getByDisplayValue("Precision Machine")).toHaveAttribute("name", "productInterest");
    expect(within(form).getByDisplayValue("/products/precision-machine")).toHaveAttribute("name", "sourcePage");
    expect(container.querySelector("script[data-product-schema]")?.textContent).toContain('"name":"Precision Machine"');
    expect(container.querySelector("script[data-breadcrumb-schema]")?.textContent).toContain('"BreadcrumbList"');
  });

  it("renders every configured section image and application link", () => {
    const withMedia = structuredClone(content);
    withMedia.sections["core-advantages"].items[0].image = "/products/advantage.png";
    withMedia.sections["core-advantages"].items[0].imageAlt = "Rigid frame close-up";
    withMedia.sections["industry-applications"].items[0].image = "/products/application.png";
    withMedia.sections["industry-applications"].items[0].imageAlt = "Cabinet application";
    withMedia.sections["industry-applications"].items[0].href = "/applications/cabinets";
    render(<ProductDetailPageTemplate content={withMedia} />);

    expect(screen.getByAltText("Rigid frame close-up")).toBeInTheDocument();
    expect(screen.getByAltText("Safety guard")).toBeInTheDocument();
    expect(screen.getByAltText("Cabinet application")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Cabinets/i })).toHaveAttribute("href", "/applications/cabinets");
  });

  it("renders CMS media URLs directly so overview and module images remain available", () => {
    const withCmsMedia = structuredClone(content);
    withCmsMedia.hero.image = "/api/media/hero-machine";
    withCmsMedia.sections.overview.image = {
      ...withCmsMedia.sections.overview.image,
      src: "/api/media/overview-machine",
      alt: "CMS overview machine",
    };
    withCmsMedia.sections["product-details"].items[0].image = "/api/media/product-detail";

    render(<ProductDetailPageTemplate content={withCmsMedia} />);

    expect(screen.getByAltText("ZYRON Precision Machine")).toHaveAttribute("src", "/api/media/hero-machine");
    expect(screen.getByAltText("CMS overview machine")).toHaveAttribute("src", "/api/media/overview-machine");
    expect(screen.getByAltText("Machine detail")).toHaveAttribute("src", "/api/media/product-detail");
  });

  it("removes the legacy overview facts only from the hydraulic guillotine page and vertically centers its media", () => {
    const hydraulicGuillotine = structuredClone(content);
    hydraulicGuillotine.slug = "hydraulic-guillotine-shear";
    hydraulicGuillotine.sections.overview.highlights = [
      { label: "Working range", value: "Selected by material, maximum thickness, and required cutting width" },
      { label: "Material", value: "Mild steel, stainless steel, aluminum, and galvanized sheet" },
      { label: "Drive", value: "Foot-operated, electric, energy-saving electric, or hydraulic" },
      { label: "Configuration", value: "Blade, back gauge, front support, and safety systems matched by model" },
    ];

    const { container } = render(<ProductDetailPageTemplate content={hydraulicGuillotine} />);

    expect(screen.queryByText("Working range")).not.toBeInTheDocument();
    expect(screen.queryByText("Mild steel, stainless steel, aluminum, and galvanized sheet")).not.toBeInTheDocument();
    expect(container.querySelector("#overview figure")).toHaveClass("self-center");
  });
});

