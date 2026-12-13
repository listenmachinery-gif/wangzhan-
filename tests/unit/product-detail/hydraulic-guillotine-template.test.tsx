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
      ...PRODUCT_DETAIL_ANCHORS.slice(3, -1),
      "faq",
      "related-products",
      "request-a-quote",
    ];
    expect([...container.querySelectorAll("main > section")].map((section) => section.id)).toEqual(expectedOrder);
    expect(within(screen.getByRole("navigation", { name: "Product sections" })).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(expectedOrder.map((anchor) => `#${anchor}`));
    expect(screen.getByRole("heading", { level: 1, name: "Hydraulic Guillotine Shearing Machine" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Flexible Machine Upgrades" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Frequently Asked Questions" })).toBeInTheDocument();
    expect(container.querySelectorAll("#faq details")).toHaveLength(5);
    expect(within(container.querySelector("#related-products") as HTMLElement).getByRole("link", { name: /Hydraulic Swing Beam Shearing Machine/i })).toHaveAttribute("href", "/products/hydraulic-swing-beam-shear");
  });

  it("renders the hero product name as two deliberate lines without changing its text", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);
    const heading = screen.getByRole("heading", { level: 1, name: "Hydraulic Guillotine Shearing Machine" });
    const lines = heading.querySelectorAll("[data-hydraulic-hero-title-line]");

    expect(lines).toHaveLength(2);
    expect(lines[0]).toHaveTextContent("Hydraulic Guillotine");
    expect(lines[1]).toHaveTextContent("Shearing Machine");
    expect([...lines].every((line) => line.className.includes("block"))).toBe(true);
    expect([...lines].every((line) => line.className.includes("whitespace-nowrap"))).toBe(true);
    expect(container.querySelectorAll("#core-advantages svg[class*='lucide-']")).toHaveLength(6);
  });

  it("renders the Product Details imagery as two rows of three cards with a single-line image caption", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);

    const productDetails = container.querySelector("#product-details");
    const cards = container.querySelectorAll("[data-product-detail-feature-card]");
    expect(productDetails?.querySelector("header")?.className).not.toContain("text-center");
    expect(within(productDetails as HTMLElement).getByText("///")).toBeInTheDocument();
    expect(cards).toHaveLength(6);
    expect([...cards].every((card) => card.querySelector("img") && card.querySelector("figcaption") && card.querySelector("h3"))).toBe(true);
    expect([...cards].every((card) => !card.querySelector("p"))).toBe(true);
    expect([...cards].every((card) => card.querySelector("[data-product-detail-image]")?.className.includes("aspect-[4/3]"))).toBe(true);
  });

  it("removes the overview helper copy and limits optional configurations to a two-by-three desktop grid", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);
    const optionalConfigurations = container.querySelector("#optional-configurations");
    const grid = optionalConfigurations?.querySelector("[data-optional-configurations-grid]");
    const images = grid?.querySelectorAll("img") ?? [];

    expect(screen.queryByText(/Designed for dependable straight-line sheet cutting/i)).not.toBeInTheDocument();
    expect(grid?.className).toContain("lg:grid-cols-3");
    expect(grid?.children).toHaveLength(6);
    expect(images).toHaveLength(6);
    expect([...images].every((image) => image.className.includes("object-cover"))).toBe(true);
    expect([...images].every((image) => !image.className.includes("p-3"))).toBe(true);
  });

  it("renders editable media and preserves the real specification values", () => {
    render(<ProductDetailPageTemplate content={content} />);

    expect(screen.getAllByAltText("ZYRON hydraulic guillotine shearing machine").length).toBeGreaterThan(1);
    expect(screen.getByAltText("Mild steel sheets")).toBeInTheDocument();
    const table = screen.getByRole("table", { name: "Hydraulic Guillotine Shear Technical Parameters" });
    expect(within(table).getByRole("rowheader", { name: "QC11Y-6×3200" })).toBeInTheDocument();
    expect(within(table).getByRole("cell", { name: "3200" })).toBeInTheDocument();
  });

  it("does not render the product or workpiece icon summary below Industry Applications", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);
    const applications = container.querySelector("#industry-applications") as HTMLElement;

    expect(within(applications).getAllByRole("link")).toHaveLength(6);
    expect(within(applications).queryByText("Batch Production")).not.toBeInTheDocument();
    expect(within(applications).queryByText("Dimensional Consistency")).not.toBeInTheDocument();
    expect(within(applications).queryByText("Workshop Flexibility")).not.toBeInTheDocument();
  });

  it("uses the shearing category banner typography scale for every module heading and description", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);

    const headings = container.querySelectorAll("[data-hydraulic-section-heading]");
    const descriptions = container.querySelectorAll("[data-hydraulic-section-description]");

    expect(headings).toHaveLength(10);
    expect(descriptions).toHaveLength(9);
    expect([...headings].every((heading) => heading.className.includes("text-[clamp(38px,11vw,50px)]"))).toBe(true);
    expect([...headings].every((heading) => heading.className.includes("xl:text-[clamp(45px,3.15vw,54px)]"))).toBe(true);
    expect([...descriptions].every((description) => description.className.includes("text-base"))).toBe(true);
    expect([...descriptions].every((description) => description.className.includes("xl:text-lg"))).toBe(true);
  });

  it("matches the overview and core advantage icons to their engineering content", () => {
    const { container } = render(<ProductDetailPageTemplate content={content} />);
    const overview = container.querySelector("#overview");
    const advantages = container.querySelector("#core-advantages");

    expect(overview?.querySelector("svg.lucide-construction")).toBeTruthy();
    expect(overview?.querySelector("svg.lucide-move-vertical")).toBeTruthy();
    expect(overview?.querySelector("svg.lucide-monitor-cog")).toBeTruthy();
    expect(advantages?.querySelector("svg.lucide-construction")).toBeTruthy();
    expect(advantages?.querySelector("svg.lucide-droplets")).toBeTruthy();
    expect(advantages?.querySelector("svg.lucide-grip-horizontal")).toBeTruthy();
    expect(advantages?.querySelector("svg.lucide-align-vertical-space-around")).toBeTruthy();
    expect(advantages?.querySelector("svg.lucide-ruler")).toBeTruthy();
    expect(advantages?.querySelector("svg.lucide-panels-top-left")).toBeTruthy();
  });

  it("shows the new module descriptions when an older published record still has empty description fields", () => {
    const legacyPublishedContent = structuredClone(content);
    legacyPublishedContent.sections.overview.description = "";
    legacyPublishedContent.sections["core-advantages"].description = "";
    legacyPublishedContent.sections["material-versatility"].description = "";
    legacyPublishedContent.sections["industry-applications"].description = "";

    render(<ProductDetailPageTemplate content={legacyPublishedContent} />);

    expect(screen.queryByText(/dependable straight-line sheet cutting/i)).not.toBeInTheDocument();
    expect(screen.getByText(/six coordinated systems support structural rigidity/i)).toBeInTheDocument();
    expect(screen.getByText(/review common sheet materials for preliminary machine selection/i)).toBeInTheDocument();
    expect(screen.getByText(/from general sheet-metal workshops to HVAC/i)).toBeInTheDocument();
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
