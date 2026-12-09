// @vitest-environment jsdom

import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryPageRenderer } from "@/components/category-page/CategoryPageRenderer";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "laser-category", slug: "laser-cutting-machines", name: "Fiber Laser Cutting Machine Series",
  summary: "Laser systems", description: "Laser systems", heroImage: "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
  capability: "Precision Fiber Laser Cutting",
};
const slugs = [
  "single-table-fiber-laser-cutting-machine", "sheet-and-tube-fiber-laser-cutting-machine",
  "fiber-tube-laser-cutting-machine", "exchange-table-fiber-laser-cutting-machine",
];
const products: CategoryPageProduct[] = slugs.map((slug, index) => ({ id: `product-${index}`, slug, name: slug, summary: `${slug} summary`, image: `/products/catalog/${slug}.png` }));

describe("laser product range rendering", () => {
  it("renders the three requested products with semantic headings and real links", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const { container } = render(<CategoryPageRenderer document={document} context={{ category, products, productCategories: [], shippingHighlights: [] }} />);
    const range = container.querySelector("#product-range") as HTMLElement;
    expect(within(range).getByRole("heading", { level: 2, name: "Precision Fiber Laser Cutting Solutions" })).toBeInTheDocument();
    expect(range.querySelectorAll("[data-category-product-card]")).toHaveLength(3);
    expect(within(range).getAllByRole("heading", { level: 3 })).toHaveLength(3);
    expect(range.textContent).not.toContain("Exchange-Table Fiber Laser Cutting Machine");
    expect(within(range).getByRole("link", { name: "View Single-Table Fiber Laser Cutting Machine details" })).toHaveAttribute("href", "/products/single-table-fiber-laser-cutting-machine");
    expect(within(range).getAllByRole("button", { name: /Request a Quote for/ })).toHaveLength(3);
    expect(range.querySelectorAll("img")).toHaveLength(3);
    expect([...range.querySelectorAll("[data-category-machine-model]")].map((item) => item.textContent)).toEqual(["ZYS", "ZYST", "ZYT"]);
    expect(range.textContent).toContain("View Single-Table Laser Cutter");
    expect(range.textContent).toContain("View Sheet & Tube Laser Cutter");
    expect(range.textContent).toContain("View Tube Laser Cutter");
    expect(range.textContent).not.toContain("View Details");
  });
});
