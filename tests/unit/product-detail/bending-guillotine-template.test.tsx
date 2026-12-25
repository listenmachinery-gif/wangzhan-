// @vitest-environment jsdom

import { isFoldingMachine } from "@/lib/product-detail/folding";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { BENDING_GUILLOTINE_TARGETS } from "@/lib/product-detail/bending-guillotine-content";
import { HYDRAULIC_GUILLOTINE_OBSOLETE_OVERVIEW_DESCRIPTION } from "@/lib/product-detail/hydraulic-guillotine-content";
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
    expect(container.querySelectorAll("[data-hydraulic-hero-title-line]")).toHaveLength(isFoldingMachine(slug) ? 0 : 2);
    expect(container.querySelector("script[data-product-schema]")?.textContent).toContain('"@type":"Product"');
    if (isFoldingMachine(slug)) {
      expect(container.querySelector("script[data-webpage-schema]")).toBeInTheDocument();
      const breadcrumb = JSON.parse(container.querySelector("script[data-breadcrumb-schema]")!.textContent!);
      expect(breadcrumb.itemListElement).toHaveLength(4);
      expect(container.querySelector("#optional-configurations")).not.toBeInTheDocument();
      expect(container.querySelector('a[href="#optional-configurations"]')).not.toBeInTheDocument();
    } else {
      expect(container.querySelector("script[data-webpage-schema]")).not.toBeInTheDocument();
    }
  });

  it.each(BENDING_GUILLOTINE_TARGETS)(
    "renders authorized material images only for $slug",
    ({ slug, name }) => {
      const page = content(slug, name);
      page.sections["material-versatility"].items = [{
        id: "mild-steel",
        material: "Mild Steel",
        capability: "Existing material capability copy.",
        limitations: "Existing material limitation copy.",
        verified: true,
        image: "/api/media/mild-steel",
        imageAlt: "Mild steel sheet",
      }];

      const { container } = render(<ProductDetailPageTemplate content={page} />);
      const materialSection = container.querySelector("#material-versatility");
      const cards = materialSection?.querySelectorAll("[data-material-versatility-card]") ?? [];

      expect(cards.length).toBeGreaterThan(0);
      expect(
        [...cards].every((card) =>
          card.getAttribute("data-material-layout") === "image-above-copy",
        ),
      ).toBe(true);
      expect(
        [...cards].every((card) =>
          isFoldingMachine(slug)
            ? !card.querySelector("[data-material-image]")
            : card.querySelector("[data-material-image]")?.className.includes("aspect-[1.45/1]"),
        ),
      ).toBe(true);
      expect(
        [...cards].every((card) =>
          card.querySelector("[data-material-copy]")?.className.includes("p-6"),
        ),
      ).toBe(true);
    },
  );

  it("does not change unrelated product pages", () => {
    const { container } = render(<ProductDetailPageTemplate content={content("unrelated-product", "Unrelated Product")} />);

    expect(container.querySelector("[data-hydraulic-shear-detail]")).not.toBeInTheDocument();
    expect(container.querySelector('[data-product-detail-page="unrelated-product"]')).toBeInTheDocument();
  });

  it("renders the current CMS hero title instead of the release-time product name", () => {
    const page = content(
      "electro-hydraulic-servo-cnc-press-brake",
      "Electro-Hydraulic Servo CNC Press Brake",
    );
    page.hero.title = "CMS Edited Precision Press Brake";

    const { container } = render(<ProductDetailPageTemplate content={page} />);

    expect(container.querySelector("h1")).toHaveTextContent("CMS Edited Precision Press Brake");
    expect(container.querySelector("h1")).not.toHaveTextContent(
      "Electro-Hydraulic Servo CNC Press Brake",
    );
  });

  it("does not suppress CMS overview fields or restore deleted descriptions on the seven bending pages", () => {
    const page = content(
      "torsion-bar-cnc-press-brake",
      "Torsion Bar CNC Press Brake",
    );
    page.sections.overview.description = HYDRAULIC_GUILLOTINE_OBSOLETE_OVERVIEW_DESCRIPTION;
    page.sections.overview.highlights = [
      { label: "Working range", value: "CMS published working range" },
    ];
    page.sections["core-advantages"].description = "";

    const { container } = render(<ProductDetailPageTemplate content={page} />);
    const overview = container.querySelector("#overview");
    const advantages = container.querySelector("#core-advantages");

    expect(overview).toHaveTextContent(HYDRAULIC_GUILLOTINE_OBSOLETE_OVERVIEW_DESCRIPTION);
    expect(overview).toHaveTextContent("CMS published working range");
    expect(advantages?.querySelector("[data-hydraulic-section-description]")).not.toBeInTheDocument();
  });
});
