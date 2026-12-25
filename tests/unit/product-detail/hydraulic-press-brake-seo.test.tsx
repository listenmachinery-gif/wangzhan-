// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { hydraulicPressBrakeCopy } from "@/lib/product-detail/hydraulic-press-brake-copy";
import { hydraulicPressBrakeSlugs, upgradeHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-upgrade";
import { preparePressBrakeIconUpdate } from "@/lib/product-detail/press-brake-icon-rollout";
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
    const modules = [
      ["overview", "overview", 3, "size-8", "2"],
      ["core-advantages", "advantage", 6, "size-16", "1.6"],
      ["request-a-quote", "quote", 4, "size-7", "2"],
    ] as const;
    for (const [id, slot, count, dimension, strokeWidth] of modules) {
      const icons = container.querySelectorAll(`#${id} svg[data-feature-slot="${slot}"]`);
      expect(icons).toHaveLength(count);
      for (const icon of icons) {
        expect(icon).toHaveClass(dimension);
        expect(icon).toHaveAttribute("stroke-width", strokeWidth);
        expect(icon).toHaveAttribute("aria-hidden", "true");
        expect(icon).toHaveAttribute("fill", "none");
        expect(icon.querySelector("image")).toBeNull();
      }
    }
  });
});

it("adds WC67K tooling exactly once and preserves the five existing configurations and media", () => {
  const slug = "torsion-bar-cnc-press-brake";
  const original = upgradeHydraulicPressBrake(fixtures.get(slug)!, fixtures, links);
  const existing = [
    "DSP Laser Safety System", "Laser Angle Measurement System", "WILA Pneumatic Clamping System",
    "Crowning System", "X + R Axis Backgauge System",
  ].map((title, index) => ({
    id: `existing-${index}`, title, description: "Existing option", image: "/products/option.webp",
    imageAlt: title, compatibleModels: [], availability: "optional" as const,
  }));
  original.sections["optional-configurations"].items = existing;
  const image = "/api/media/approved-tooling";
  const updated = preparePressBrakeIconUpdate(original, image);
  expect(updated.sections["optional-configurations"].items.slice(0, 5)).toEqual(existing);
  expect(updated.sections["optional-configurations"].items.at(-1)).toMatchObject({
    id: "custom-punches-and-dies", title: "Custom Punches & Dies", image, availability: "optional",
  });
  expect(updated.sections.overview.highlights[1]).toMatchObject({
    label: "Standard TP10S Control", iconKey: "monitor", image: original.sections.overview.highlights[1].image,
  });
  expect(updated.hero).toEqual(original.hero);
  expect(updated.seo).toEqual(original.seo);
  expect(preparePressBrakeIconUpdate(updated, image)).toEqual(updated);
  const [tooling] = updated.sections["optional-configurations"].items.slice(5);
  const existingAlias = { ...updated, sections: { ...updated.sections, "optional-configurations": {
    ...updated.sections["optional-configurations"],
    items: [...existing, { ...tooling, id: "existing-special-tooling", title: "Special Punches and Dies" }],
  } } };
  expect(preparePressBrakeIconUpdate(existingAlias, image).sections["optional-configurations"].items.at(-1)?.id)
    .toBe("existing-special-tooling");
});
