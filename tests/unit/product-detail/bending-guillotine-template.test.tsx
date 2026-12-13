// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { BENDING_GUILLOTINE_TARGETS } from "@/lib/product-detail/bending-guillotine-content";
import { createProductDetailDraft } from "@/lib/product-detail/migration";

function content(slug: string, name: string) {
  return createProductDetailDraft({
    productId: `${slug}-product-id`,
    slug,
    name,
    summary: `${name} summary.`,
    description: `${name} description.`,
    categoryName: "Bending Machines",
    image: `/api/media/${slug}-hero`,
    imageAlt: `${name} hero`,
    modules: [],
    legacy: { highlights: [], specs: [], applications: [], options: [] },
  });
}

afterEach(cleanup);

describe("bending product detail presentation scope", () => {
  it.each(BENDING_GUILLOTINE_TARGETS)("uses the reference layout for $slug", ({ slug, name }) => {
    const { container } = render(<ProductDetailPageTemplate content={content(slug, name)} />);

    expect(container.querySelector("[data-hydraulic-shear-detail]"))?.toHaveAttribute(
      "data-product-detail-page",
      slug,
    );
    expect(container.querySelectorAll("[data-hydraulic-hero-title-line]")).toHaveLength(2);
  });

  it("does not change unrelated product pages", () => {
    const { container } = render(<ProductDetailPageTemplate content={content("unrelated-product", "Unrelated Product")} />);

    expect(container.querySelector("[data-hydraulic-shear-detail]")).not.toBeInTheDocument();
    expect(container.querySelector('[data-product-detail-page="unrelated-product"]')).toBeInTheDocument();
  });
});
