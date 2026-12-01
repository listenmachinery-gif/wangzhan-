// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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
  heroImage: "/products/product-center-hero.png",
  capability: "Precision Cutting",
};

const products: CategoryPageProduct[] = [
  {
    id: "product-electric-shear",
    slug: "small-electric-shearing-machine",
    name: "Small Electric Shearing Machine",
    summary: "Compact electric shearing for light-gauge sheet.",
    image: "/products/shearing/small-electric-shearing-machine.png",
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
  it("renders one H1 and server-visible section headings and FAQ content", () => {
    const { container } = renderCategory();

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Shearing Machines" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "What Is a Shearing Machine?" })).toBeInTheDocument();
    expect(screen.getByText("Which information is needed to select a shearing machine?")).toBeInTheDocument();
    expect(screen.getByText(/Share the material, maximum thickness/)).toBeInTheDocument();
  });

  it("uses real product links and carries product context into the quote form", () => {
    const { container } = renderCategory();

    const card = container.querySelector("[data-category-product-card]");
    expect(card).toBeInTheDocument();
    expect(within(card as HTMLElement).getByRole("link", { name: /View Small Electric Shearing Machine details/ })).toHaveAttribute(
      "href",
      "/products/small-electric-shearing-machine",
    );
    fireEvent.click(within(card as HTMLElement).getByRole("button", { name: /Request a Quote for Small Electric Shearing Machine/ }));
    expect(screen.getByRole("combobox", { name: "Product Interest" })).toHaveValue("Small Electric Shearing Machine");
    expect(container.querySelector('input[name="productId"]')).toHaveValue("product-electric-shear");
    expect(container.querySelector('input[name="productSlug"]')).toHaveValue("small-electric-shearing-machine");
    expect(container.querySelector('input[name="productName"]')).toHaveValue("Small Electric Shearing Machine");
  });

  it("builds sticky navigation from enabled visible modules in document order", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    document.nodes = document.nodes.map((node) => {
      if (node.type === "CATEGORY_APPLICATIONS") {
        return { ...node, content: { ...(node.content as Record<string, unknown>), enabled: false } };
      }
      if (node.type === "CATEGORY_FAQ") {
        return { ...node, style: { ...node.style, visible: false } };
      }
      return node;
    });

    renderCategory(document);
    const navigation = screen.getByRole("navigation", { name: "Category sections" });
    const labels = within(navigation).getAllByRole("link").map((link) => link.textContent);

    expect(labels.slice(0, 4)).toEqual(["Overview", "Models", "Why ZYRON", "Selection Guide"]);
    expect(within(navigation).queryByRole("link", { name: "Industries" })).not.toBeInTheDocument();
    expect(within(navigation).queryByRole("link", { name: "FAQ" })).not.toBeInTheDocument();
  });

  it("does not render hidden modules or invent customer delivery records", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    document.nodes = document.nodes.map((node) => node.type === "CATEGORY_ACCESSORIES"
      ? { ...node, style: { ...node.style, visible: false } }
      : node);

    renderCategory(document);

    expect(screen.queryByRole("heading", { name: "Tooling & Accessories" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("shipping-story-card")).not.toBeInTheDocument();
    expect(screen.getByText("No published delivery records are available for this category yet.")).toBeInTheDocument();
  });
});
