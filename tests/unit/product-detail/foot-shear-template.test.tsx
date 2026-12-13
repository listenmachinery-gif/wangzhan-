// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";

function contentFixture(): ProductDetailPageContent {
  const content = createProductDetailDraft({
    productId: "foot-shear-product-id",
    slug: "foot-shear",
    name: "Foot Operated Shearing Machine",
    summary: "Foot-operated sheet shearing machine.",
    description: "Verified foot shear description.",
    categoryName: "Shearing Machines",
    image: "/api/media/foot-shear-hero",
    imageAlt: "ZYRON foot shear",
    modules: [],
    legacy: { highlights: [], specs: [], applications: [], options: [] },
  });
  content.sections["product-details"].items = Array.from({ length: 6 }, (_, index) => ({
    id: `detail-${index + 1}`,
    image: `/api/media/detail-${index + 1}`,
    alt: `Detail ${index + 1}`,
    caption: "",
    componentName: `Detail ${index + 1}`,
    technicalDescription: `Verified detail ${index + 1}.`,
  }));
  return {
    ...content,
    sections: {
      ...content.sections,
      "related-products": {
        eyebrow: "RELATED MACHINES",
        title: "Explore More Shearing Solutions",
        description: "Compare other ZYRON shearing machines.",
        items: [{
          id: "small-electric-shear",
          title: "Small Electric Shearing Machine",
          description: "Compact electric sheet cutting for routine workshop production.",
          image: "/_optimized/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.webp",
          imageAlt: "ZYRON small electric shearing machine",
          href: "/products/small-electric-shearing-machine",
          ctaLabel: "Learn More",
        }],
      },
    },
  } as ProductDetailPageContent;
}

afterEach(cleanup);

describe("Foot Shear unified product detail page", () => {
  it("keeps the Foot Shear H1 and uses the recovered module order with four details, no options, and Related Machines", () => {
    const { container } = render(<ProductDetailPageTemplate content={contentFixture()} />);
    const expectedOrder = [
      "overview",
      "product-details",
      "core-advantages",
      "material-versatility",
      "technical-specifications",
      "industry-applications",
      "faq",
      "related-products",
      "request-a-quote",
    ];

    expect(screen.getByRole("heading", { level: 1, name: "Foot Operated Shearing Machine" })).toBeInTheDocument();
    expect([...container.querySelectorAll("main > section")].map((section) => section.id)).toEqual(expectedOrder);
    expect(within(screen.getByRole("navigation", { name: "Product sections" })).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(expectedOrder.map((anchor) => `#${anchor}`));
    expect(container.querySelector("#optional-configurations")).not.toBeInTheDocument();
    expect(container.querySelectorAll("[data-product-detail-feature-card]")).toHaveLength(4);
    expect(container.querySelector("[data-product-details-grid]")).toHaveClass("xl:grid-cols-2");
    expect(container.querySelector("[data-product-details-grid]")).not.toHaveClass("xl:grid-cols-3");

    const related = container.querySelector("#related-products") as HTMLElement;
    expect(related).toBeInTheDocument();
    expect(within(related).getByRole("link", { name: /Small Electric Shearing Machine/i })).toHaveAttribute("href", "/products/small-electric-shearing-machine");
    expect(screen.getByRole("form", { name: "Request a quote for Foot Operated Shearing Machine" })).toBeInTheDocument();
    expect(container.querySelectorAll("#faq details")).toHaveLength(5);
  });

  it("omits the Related Machines navigation item when legacy CMS content lacks that optional section", () => {
    const legacy = structuredClone(contentFixture());
    delete legacy.sections["related-products"];

    const { container } = render(<ProductDetailPageTemplate content={legacy} />);
    const navigation = within(screen.getByRole("navigation", { name: "Product sections" }));

    expect(container.querySelector("#related-products")).not.toBeInTheDocument();
    expect(navigation.queryByRole("link", { name: "Related Machines" })).not.toBeInTheDocument();
  });
});
