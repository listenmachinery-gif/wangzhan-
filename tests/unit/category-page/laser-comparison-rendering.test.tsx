// @vitest-environment jsdom

import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CategoryPageRenderer } from "@/components/category-page/CategoryPageRenderer";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "laser-category",
  slug: "laser-cutting-machines",
  name: "Fiber Laser Cutting Machine Series",
  summary: "Laser systems",
  description: "Laser systems",
  heroImage: "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
  capability: "Precision Fiber Laser Cutting",
};

const products: CategoryPageProduct[] = [
  ["exchange-table-fiber-laser-cutting-machine", "Exchange-Table Fiber Laser Cutting Machine"],
  ["fiber-tube-laser-cutting-machine", "Fiber Tube Laser Cutting Machine"],
  ["sheet-and-tube-fiber-laser-cutting-machine", "Sheet and Tube Fiber Laser Cutting Machine"],
  ["single-table-fiber-laser-cutting-machine", "Single-Table Fiber Laser Cutting Machine"],
].map(([slug, name]) => ({ id: slug, slug, name, summary: `${name} summary`, image: `/products/catalog/${slug}.png` }));

describe("laser machine comparison rendering", () => {
  it("renders the Shearing matrix layout with three machine columns and eight semantic rows", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const { container } = render(<CategoryPageRenderer document={document} context={{ category, products, productCategories: [], shippingHighlights: [] }} />);
    const section = container.querySelector("#machine-comparison") as HTMLElement;
    const table = within(section).getByRole("table");

    expect(section).toHaveAttribute("data-category-comparison-layout", "shearing-matrix");
    expect(within(section).getByRole("heading", { level: 2, name: "Find the Right Fiber Laser Cutting Solution for Your Production." })).toBeInTheDocument();
    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "COMPARISON ITEM",
      "Single-Table Fiber Laser Cutting Machine",
      "Sheet and Tube Fiber Laser Cutting Machine",
      "Fiber Tube Laser Cutting Machine",
    ]);
    expect(within(table).getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual([
      "Primary Cutting Application",
      "Cutting Format & Workpiece Geometry",
      "Machine Structure & Motion System",
      "Material Compatibility & Capacity",
      "Laser Power & Cutting Performance",
      "Cutting Accuracy & Edge Quality",
      "CNC Control & Automation",
      "Production Efficiency & Key Advantage",
    ]);
    expect(within(table).getAllByRole("row")).toHaveLength(9);
    expect(section.querySelectorAll("img")).toHaveLength(0);
    expect(section).toHaveTextContent("Selection depends on material type, sheet dimensions, tube diameter, wall thickness, cutting accuracy and production volume.");
    expect(within(section).getByRole("link", { name: "GET MACHINE RECOMMENDATION" })).toHaveAttribute("href", "#machine-selector");
  });

  it("upgrades the existing generated laser comparison without changing other modules", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const heroBefore = document.nodes.find((node) => node.type === "CATEGORY_HERO");
    const legacyDocument = {
      ...document,
      nodes: document.nodes.map((node) => node.type === "CATEGORY_COMPARISON"
        ? {
            ...node,
            content: {
              ...(node.content as Record<string, unknown>),
              title: "Find the Right Fiber Laser Cutting Machine Series for Your Production.",
              description: "Compare the available fiber laser cutting machine series and identify the most suitable equipment for your production requirements.",
              products: products.map((product) => ({
                id: `compare-${product.id}`,
                name: product.name,
                image: product.image,
                imageAlt: product.name,
                href: `/products/${product.slug}`,
              })),
              comparison: {
                headers: [
                  "COMPARISON ITEM",
                  "Exchange-Table Fiber Laser Cutting Machine",
                  "Fiber Tube Laser Cutting Machine",
                  "Sheet and Tube Fiber Laser Cutting Machine",
                  "Single-Table Fiber Laser Cutting Machine",
                ],
                rows: [
                  ["Product Positioning", "Precision Fiber Laser Cutting", "Precision Fiber Laser Cutting", "Precision Fiber Laser Cutting", "Precision Fiber Laser Cutting"],
                  ["Typical Application", "Exchange table", "Tube", "Sheet and tube", "Single table"],
                  ["Selection Basis", "Material", "Material", "Material", "Material"],
                  ["Configuration", "Configured", "Configured", "Configured", "Configured"],
                  ["Engineering Support", "Available", "Available", "Available", "Available"],
                ],
              },
            },
          }
        : node),
    };

    const { container } = render(<CategoryPageRenderer document={legacyDocument} context={{ category, products, productCategories: [], shippingHighlights: [] }} />);
    const section = container.querySelector("#machine-comparison") as HTMLElement;

    expect(within(section).getByRole("heading", { level: 2, name: "Find the Right Fiber Laser Cutting Solution for Your Production." })).toBeInTheDocument();
    expect(within(section).getAllByRole("rowheader")).toHaveLength(8);
    expect(legacyDocument.nodes.find((node) => node.type === "CATEGORY_HERO")).toEqual(heroBefore);
  });
});
