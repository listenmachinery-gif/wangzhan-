// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { InquiryForm } from "@/components/InquiryForm";
import { productCategories } from "@/data/products";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { buildCategoryStructuredData } from "@/lib/category-page/seo";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";
import { parseInquiryPayload } from "@/lib/validation/inquiries";

const category: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Straight sheet cutting equipment.",
  description: "Published shearing machines.",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Cutting",
};

const products: CategoryPageProduct[] = [
  { id: "product-1", slug: "published-shear", name: "Published Shear", summary: "Real product summary.", image: "/_optimized/products/product-center-hero.webp" },
];

describe("category structured data", () => {
  it("builds breadcrumbs, collection and item list only from the real category products", () => {
    const schemas = buildCategoryStructuredData({
      category,
      products,
      document: createDefaultCategoryPageDocument(category, products),
    });

    expect(schemas.map((schema) => schema["@type"])).toEqual([
      "BreadcrumbList",
      "CollectionPage",
      "ItemList",
      "FAQPage",
    ]);
    const serialized = JSON.stringify(schemas);
    expect(serialized).toContain("https://www.zyroncnc.com/products/published-shear");
    expect(serialized).not.toContain("AggregateRating");
    expect(serialized).not.toContain('"offers":');
    const faq = schemas.find((schema) => schema["@type"] === "FAQPage") as { mainEntity: unknown[] };
    expect(faq.mainEntity).toHaveLength(30);
    expect(serialized).not.toContain("authoritative model record");
  });

  it("omits FAQ schema when the FAQ module is hidden", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    document.nodes = document.nodes.map((node) => node.type === "CATEGORY_FAQ"
      ? { ...node, style: { ...node.style, visible: false } }
      : node);

    expect(buildCategoryStructuredData({ category, products, document }).map((schema) => schema["@type"]))
      .toEqual(["BreadcrumbList", "CollectionPage", "ItemList"]);
  });
});

describe("category inquiry context", () => {
  it("submits category and product slugs as hidden form context", () => {
    const { container } = render(<InquiryForm
      productCategories={productCategories}
      inquiryContext={{ categorySlug: "shearing-machines", categoryName: "Shearing Machines", productSlug: "published-shear" }}
    />);

    expect(container.querySelector('input[name="categorySlug"]')).toHaveValue("shearing-machines");
    expect(container.querySelector('input[name="categoryName"]')).toHaveValue("Shearing Machines");
    expect(container.querySelector('input[name="productSlug"]')).toHaveValue("published-shear");
    expect(screen.getByRole("button", { name: /Send Inquiry/ })).toBeInTheDocument();
  });

  it("validates and preserves category context in normalized inquiry data", () => {
    const inquiry = parseInquiryPayload({
      name: "Ada Buyer",
      email: "ada@example.com",
      productInterest: "Published Shear",
      categorySlug: "shearing-machines",
      categoryName: "Shearing Machines",
      productSlug: "published-shear",
      requirement: "We need engineering guidance for this cutting application.",
      website: "",
    });

    expect(inquiry.categorySlug).toBe("shearing-machines");
    expect(inquiry.categoryName).toBe("Shearing Machines");
    expect(inquiry.productSlug).toBe("published-shear");
  });
});
