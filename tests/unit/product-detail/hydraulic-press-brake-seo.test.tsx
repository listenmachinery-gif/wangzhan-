// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { hydraulicPressBrakeCopy } from "@/lib/product-detail/hydraulic-press-brake-copy";
import { hydraulicPressBrakeSlugs, upgradeHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-upgrade";
import { createProductDetailDraft } from "@/lib/product-detail/migration";

const fixtures = new Map(hydraulicPressBrakeSlugs.map((slug) => {
  const copy = hydraulicPressBrakeCopy[slug];
  const record = createProductDetailDraft({
    productId: `machine-${copy.model}`, slug, name: copy.name, summary: copy.heroCopy,
    description: copy.description, categoryName: "Bending Machines",
    image: `/products/${slug}.webp`, imageAlt: copy.name, modules: [],
    legacy: { highlights: [], specs: [], applications: [], options: [] },
  });
  record.sections["industry-applications"].items = Object.entries(copy.industries).map(([title], index) => ({
    id: `industry-${index}`, title, description: "Industry description", productOrPart: "Formed part",
    image: "", imageAlt: "", href: "/products/hydraulic-guillotine-shear",
  }));
  return [slug, record] as const;
}));
const links = new Set(Object.values(hydraulicPressBrakeCopy).flatMap((record) => Object.values(record.industries)));

afterEach(cleanup);
describe("hydraulic press brake SEO rollout", () => {
  it.each(hydraulicPressBrakeSlugs)("renders the approved sections and identity for %s", (slug) => {
    const record = fixtures.get(slug)!;
    const edited = upgradeHydraulicPressBrake(record, fixtures, links);
    expect(edited.productId).toBe(record.productId);
    expect(edited.sections["technical-specifications"].rows).toEqual(record.sections["technical-specifications"].rows);
    expect(edited.sections.overview.highlights).toHaveLength(3);
    expect(edited.sections["core-advantages"].items.every((item) => item.image)).toBe(true);
    const { container } = render(<ProductDetailPageTemplate content={edited} />);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Bending Machines");
    expect(within(screen.getByRole("navigation", { name: "Product sections" })).getAllByRole("link")).toHaveLength(10);
    expect(container.querySelectorAll("#faq details")).toHaveLength(5);
    expect(container.querySelectorAll("#related-products a")).toHaveLength(2);
    expect(container.querySelectorAll('#industry-applications a[href^="/applications/"]')).toHaveLength(6);
    expect(screen.getByText(`Your inquiry is for the ${record.hero.title}.`)).toBeInTheDocument();
    expect(container.querySelector('input[name="productId"]')).toHaveValue(record.productId);
    expect(container.querySelector("script[data-model-list-schema]")).toBeInTheDocument();
  });
});
