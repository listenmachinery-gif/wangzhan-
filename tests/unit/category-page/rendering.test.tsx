// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CategoryPageTemplate } from "@/components/category-page/CategoryPageTemplate";
import { productCategories } from "@/data/products";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type {
  CategoryPageCategory,
  CategoryPageProduct,
} from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Straight cutting equipment for sheet metal production.",
  description: "Published shearing machines for industrial sheet processing.",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Cutting",
};

const products: CategoryPageProduct[] = [
  {
    id: "product-electric-shear",
    slug: "compact-electric-shearing-machine",
    name: "Small Electric Shearing Machine",
    summary: "Compact electric shearing for light-gauge sheet.",
    image: "/_optimized/products/shearing/small-electric-shearing-machine.webp",
  },
];

function renderCategory(document = createDefaultCategoryPageDocument(category, products)) {
  return render(
    <CategoryPageTemplate
      document={document}
      context={{
        category,
        products,
        productCategories,
        shippingHighlights: [],
      }}
    />,
  );
}

afterEach(cleanup);

describe("category page rendering", () => {
  it("renders one H1 and all server-visible module headings", () => {
    const { container } = renderCategory();

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: /Industrial Shearing Machines/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "What Is a Shearing Machine?" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Five Machine Types. One Complete Shearing Range." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Find the Right Shearing Technology for Your Production." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Find the Right Shearing Machine for Your Production" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Precision Shearing Blades" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Precision Cutting Across Multiple Industries." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Tell Us About Your Shearing Requirements." })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: "Engineered for Consistent Cutting Performance." })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: "How to Choose the Right Shearing Machine." })).not.toBeInTheDocument();
  });

  it("renders the reference-style core components showcase as semantic editable content", () => {
    const { container } = renderCategory();
    const showcase = container.querySelector('[data-page-node="category-core-components"]');

    expect(showcase).toBeInTheDocument();
    expect(within(showcase as HTMLElement).getByText("CORE COMPONENTS", { exact: true })).toBeInTheDocument();
    expect(showcase).not.toHaveTextContent("/ 01");
    expect(within(showcase as HTMLElement).getByRole("heading", { level: 2, name: "Precision Shearing Blades" })).toBeInTheDocument();
    expect(within(showcase as HTMLElement).getByText("Engineered for Precision. Built to Last.")).toBeInTheDocument();
    expect(within(showcase as HTMLElement).getByRole("img", { name: "ZYRON precision shearing machine blades made from high-alloy tool steel with four cutting edges." })).toHaveAttribute("src", expect.stringContaining("precision-shearing-blades"));
    expect(showcase?.querySelectorAll("[data-core-component-point]")).toHaveLength(4);
    expect(showcase?.querySelector("a, button")).not.toBeInTheDocument();
    expect(showcase?.querySelector(".categoryCoreComponentsEyebrow")).toHaveClass("categoryPageEyebrow");
    expect(showcase?.querySelector(".categoryCoreComponentsTitle")).toHaveClass("categoryPageHeading");
    expect(showcase?.querySelector(".categoryCoreComponentsDescription")).toHaveClass("categoryPageDescription");
  });

  it("places the CRM-backed inquiry form directly after Industry Applications", () => {
    const { container } = renderCategory();
    const orderedIds = [...container.querySelectorAll("#industry-applications, #get-a-quote")].map((element) => element.id);
    const inquiry = container.querySelector('[data-page-node="category-inquiry"]');

    expect(orderedIds).toEqual(["industry-applications", "get-a-quote"]);
    expect(inquiry).toBeInTheDocument();
    expect(within(inquiry as HTMLElement).getByLabelText("Name")).toBeRequired();
    expect(within(inquiry as HTMLElement).getByLabelText("Email")).toBeRequired();
    expect(within(inquiry as HTMLElement).getByRole("button", { name: "Request a Quote" })).toBeInTheDocument();
    expect(inquiry?.querySelector('input[name="categorySlug"]')).toHaveValue("shearing-machines");
  });

  it("renders the selector with the requested cutting-length label", () => {
    const { container } = renderCategory();
    const selector = container.querySelector('[data-page-node="category-shearing-selector"]');

    expect(selector).toBeInTheDocument();
    expect(within(selector as HTMLElement).getByLabelText("Required Cutting Length")).toBeInTheDocument();
    expect(within(selector as HTMLElement).queryByLabelText("Required Cutting Width")).not.toBeInTheDocument();
  });

  it("renders the tonnage calculator only on the Bending category page while preserving one H1", () => {
    const bendingCategory: CategoryPageCategory = {
      ...category,
      id: "category-bending",
      slug: "bending-machines",
      name: "Bending Machines",
      summary: "Press brakes and sheet metal folding machines.",
      description: "Press brakes and sheet metal folding machines.",
      capability: "Sheet Metal Bending",
    };
    const document = createDefaultCategoryPageDocument(bendingCategory, []);
    const { container } = render(
      <CategoryPageTemplate
        document={document}
        context={{ category: bendingCategory, products: [], productCategories, shippingHighlights: [] }}
      />,
    );
    const selector = container.querySelector('[data-page-node="category-shearing-selector"]');

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(within(selector as HTMLElement).getByRole("heading", { level: 2, name: "Press Brake Bending Force Calculator" })).toBeInTheDocument();
    expect(within(selector as HTMLElement).getByLabelText("Tensile Strength (MPa)")).toBeInTheDocument();
    expect(within(selector as HTMLElement).queryByRole("button", { name: "FIND MY MACHINE" })).not.toBeInTheDocument();
    expect(within(selector as HTMLElement).getByRole("button", { name: "Calculate Bending Force" })).toBeInTheDocument();
    expect(selector).not.toHaveTextContent(/Bottoming|Coining|Copy Results|Print Results/);
  });

  it("renders the shearing hero as the reference-style split showcase", () => {
    const { container } = renderCategory();

    const hero = container.querySelector('[data-page-node="category-hero"]');
    expect(hero).toHaveAttribute("data-category-hero-variant", "shearing-showcase");
    expect(hero?.querySelector('[data-category-hero-machine-stage]')).toBeInTheDocument();
    expect(hero?.querySelector('img[src*="industrial-studio-background"]')).toBeInTheDocument();
    expect(hero?.querySelector('img[src*="hydraulic-guillotine-shearing-machine-hero"]')).toHaveAttribute(
      "alt",
      "ZYRON hydraulic guillotine shearing machine for accurate sheet metal cutting",
    );
  });

  it("applies the fiber-laser hero alignment without changing its published copy", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const description = "From single-table fiber laser cutting machines to integrated sheet and tube laser cutting systems, ZYRON provides advanced laser cutting solutions for different material types, thicknesses and production requirements.";
    const secondaryDescription = "Combining high cutting speed, precise CNC control and consistent cutting quality, our fiber laser cutting machines help manufacturers improve productivity, reduce material waste and achieve reliable cutting performance.";
    const tags = ["Sheet Metal Laser Cutting", "Sheet and Tube Laser Cutting", "Tube Laser Cutting"];
    document.nodes = document.nodes.map((node) => node.type === "CATEGORY_HERO"
      ? {
        ...node,
        content: {
          ...(node.content as Record<string, unknown>),
          categoryLabel: "PRECISION FIBER LASER CUTTING SOLUTIONS",
          description,
          secondaryDescription,
          tags,
        },
      }
      : node);

    const { container } = renderCategory(document);
    const hero = container.querySelector('[data-page-node="category-hero"]');

    expect(hero).toHaveClass("categoryHeroShowcaseFiberLaser");
    expect(within(hero as HTMLElement).getByText(description)).toBeInTheDocument();
    expect(within(hero as HTMLElement).getByText(secondaryDescription)).toBeInTheDocument();
    for (const tag of tags) expect(within(hero as HTMLElement).getByText(tag)).toBeInTheDocument();
  });

  it("upgrades the previously published shearing hero image without changing later modules", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    document.nodes = document.nodes.map((node) => node.type === "CATEGORY_HERO"
      ? { ...node, content: { ...(node.content as Record<string, unknown>), image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp" } }
      : node);

    const { container } = renderCategory(document);
    const hero = container.querySelector('[data-page-node="category-hero"]');

    expect(hero?.querySelector('img[src*="hydraulic-guillotine-shearing-machine-hero"]')).toBeInTheDocument();
    expect(container.querySelector('[data-page-node="category-overview"]')).toBeInTheDocument();
  });

  it("renders the Shearing overview with the supplied annotated principle diagram", () => {
    const { container } = renderCategory();

    const overview = container.querySelector('[data-page-node="category-overview"]');
    expect(overview).toHaveAttribute("data-category-overview-layout", "shearing-diagram");
    expect(within(overview as HTMLElement).getByRole("heading", { level: 2, name: "What Is a Shearing Machine?" })).toBeInTheDocument();
    expect(overview?.querySelector('img[src*="guillotine-vs-swing-beam-shear-cutting-mechanism"]')).toHaveAttribute(
      "alt",
      "Comparison of guillotine and swing beam shear cutting principles",
    );
    expect(within(overview as HTMLElement).getAllByText("Top Blade")).toHaveLength(2);
    expect(within(overview as HTMLElement).getByText("Guillotine")).toBeInTheDocument();
    expect(within(overview as HTMLElement).getByText("Swing beam shear")).toBeInTheDocument();
    expect(overview?.querySelector(".categoryOverviewShowcaseDiagram")).toHaveStyle({ aspectRatio: "1672 / 941" });
    expect(within(overview as HTMLElement).queryByText("Straight Sheet Metal Cutting")).not.toBeInTheDocument();
    expect(overview?.querySelector(".categoryOverviewShowcaseBody strong")).not.toBeInTheDocument();
  });

  it("uses real product links for the complete clickable product cards", () => {
    const { container } = renderCategory();

    const productRange = container.querySelector('[data-page-node="category-product-series"]');
    expect(productRange).toHaveAttribute("data-category-product-layout", "stacked-glass");
    expect(productRange?.querySelectorAll("[data-category-product-card]")).toHaveLength(5);
    expect(productRange?.querySelectorAll("[data-category-machine-glow]")).toHaveLength(5);
    expect(within(productRange as HTMLElement).getByText("Explore manual, electric and hydraulic sheet metal shearing solutions for different production requirements.")).toBeInTheDocument();
    expect(within(productRange as HTMLElement).getByRole("img", { name: "ZYRON hydraulic guillotine shearing machine for precision sheet metal cutting" })).toHaveAttribute(
      "alt",
      "ZYRON hydraulic guillotine shearing machine for precision sheet metal cutting",
    );
    expect(within(productRange as HTMLElement).getByText("View Guillotine Shear")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /View Small Electric Shearing Machine details/ })).toHaveAttribute(
      "href",
      "/products/compact-electric-shearing-machine",
    );
  });

  it("builds sticky navigation from enabled visible modules in document order", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    document.nodes = document.nodes.map((node) => {
      if (node.type === "CATEGORY_APPLICATIONS") {
        return { ...node, content: { ...(node.content as Record<string, unknown>), enabled: false } };
      }
      return node;
    });

    renderCategory(document);
    const navigation = screen.getByRole("navigation", { name: "Category sections" });
    const labels = within(navigation).getAllByRole("link").map((link) => link.textContent);

    expect(labels).toEqual(["Overview", "Product Range", "Machine Comparison", "Smart Machine Selector", "Core Components", "FAQ", "Request a Quote"]);
    expect(within(navigation).queryByRole("link", { name: "Industry Applications" })).not.toBeInTheDocument();

    const sticky = navigation.closest("[data-category-sticky-navigation]");
    expect(sticky).toHaveClass("sticky");
    expect(sticky).toHaveStyle({ top: "72px" });
  });

  it("renders the comparison table and keeps engineering contact available", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const { container } = renderCategory(document);

    const comparison = container.querySelector('[data-page-node="category-comparison"]');
    expect(comparison).toHaveAttribute("data-category-comparison-layout", "shearing-matrix");
    expect(comparison?.querySelectorAll("tbody tr")).toHaveLength(6);
    expect(comparison?.querySelector("table img")).not.toBeInTheDocument();

    expect(screen.getByRole("columnheader", { name: "Foot Shearing Machine" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Compact & Economical" })).toBeInTheDocument();
    expect(within(comparison as HTMLElement).getByText("Selection depends on material thickness, cutting length, accuracy and production demand.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "TALK TO AN ENGINEER" })).toHaveAttribute("href", "/contact?category=shearing-machines");
  });
});
