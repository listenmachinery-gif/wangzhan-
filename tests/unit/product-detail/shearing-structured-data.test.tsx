// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { createProductDetailDraft } from "@/lib/product-detail/migration";

const SITE_URL = "https://www.zyroncnc.com";

const shearingPages = [
  ["hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine", "/products/hydraulic-guillotine-shear"],
  ["hydraulic-swing-beam-shear", "Hydraulic Swing Beam Shearing Machine", "/products/hydraulic-swing-beam-shear"],
  ["energy-saving-electric-shearing-machine", "Energy-Saving Electric Shearing Machine", "/products/energy-saving-electric-shearing-machine"],
  ["compact-electric-shearing-machine", "Small Electric Shearing Machine", "/products/small-electric-shearing-machine"],
  ["foot-shear", "Foot Operated Shearing Machine", "/products/foot-shear"],
] as const;

function fixture(slug: string, name: string) {
  const content = createProductDetailDraft({
    productId: `${slug}-id`,
    slug,
    name,
    summary: `${name} summary`,
    description: `${name} description for structured data.`,
    categoryName: "Shearing Machines",
    image: `/products/${slug}.webp`,
    imageAlt: name,
    modules: [],
    legacy: { highlights: [], specs: [], applications: [], options: [] },
  });
  content.seo.description = `${name} verified SEO description.`;
  return content;
}

function parseSchema(container: HTMLElement, selector: string) {
  const text = container.querySelector<HTMLScriptElement>(selector)?.textContent;
  expect(text).toBeTruthy();
  return JSON.parse(text!);
}

afterEach(cleanup);

describe("B2B shearing product structured data", () => {
  it.each(shearingPages)(
    "emits valid non-commercial page entities for %s without inventing Product eligibility data",
    (slug, expectedName, expectedPath) => {
      const content = fixture(slug, expectedName);
      const { container } = render(<ProductDetailPageTemplate content={content} />);
      const pageUrl = `${SITE_URL}${expectedPath}`;

      expect(container.querySelector("script[data-product-schema]")).not.toBeInTheDocument();

      const webpage = parseSchema(container, "script[data-webpage-schema]");
      expect(webpage).toMatchObject({
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: expectedName,
        description: `${expectedName} verified SEO description.`,
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${SITE_URL}/products/${slug}.webp`,
        },
        publisher: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        about: { "@type": "Thing", name: expectedName },
      });

      const organization = parseSchema(container, "script[data-organization-schema]");
      expect(organization).toEqual({
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "ZYRON",
        url: `${SITE_URL}/`,
      });

      const breadcrumb = parseSchema(container, "script[data-breadcrumb-schema]");
      expect(breadcrumb).toMatchObject({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
      });
      expect(breadcrumb.itemListElement[2]).toEqual({
        "@type": "ListItem",
        position: 3,
        name: "Shearing Machines",
        item: `${SITE_URL}/products/series/shearing-machines`,
      });
      expect(breadcrumb.itemListElement.at(-1)).toEqual({
        "@type": "ListItem",
        position: 4,
        name: expectedName,
        item: pageUrl,
      });

      const allJsonLd = [...container.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]')]
        .map((script) => script.textContent)
        .join("\n");
      expect(allJsonLd).not.toContain('"@type":"Product"');
      expect(allJsonLd).not.toContain('"offers"');
      expect(allJsonLd).not.toContain('"review"');
      expect(allJsonLd).not.toContain('"aggregateRating"');
    },
  );

  it("keeps WebPage schema description aligned with the resolved public metadata", () => {
    const content = fixture(
      "hydraulic-swing-beam-shear",
      "Hydraulic Swing Beam Shearing Machine",
    );
    content.seo.description = "Explore the ZYRON hydraulic guillotine shearing machine, its rigid welded frame, guided blade beam, material capability, options, applications and verified technical specifications.";

    const { container } = render(<ProductDetailPageTemplate content={content} />);
    const webpage = parseSchema(container, "script[data-webpage-schema]");

    expect(webpage.description).toBe(
      "Explore QC12Y hydraulic swing beam shears with adjustable blade clearance, NC backgauge positioning and reliable hydraulic cutting. Request a quote.",
    );
  });
});
