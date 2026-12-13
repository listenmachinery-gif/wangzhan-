import { describe, expect, it } from "vitest";

import { createProductDetailDraft, productDetailDocument } from "@/lib/product-detail/migration";
import { productDetailMetadata, resolvePublishedProductDetail } from "@/lib/product-detail/publication";
import { productDetailPublicationIssues } from "@/lib/product-detail/publishing";

function fixture(slug = "machine-1", name = "Machine One") {
  const content = createProductDetailDraft({
    productId: slug, slug, name, summary: "Verified product summary.", description: "Verified overview.", categoryName: "Machines",
    image: `/products/${slug}.png`, imageAlt: name, modules: [],
    legacy: { highlights: ["Rigid frame"], specs: [{ label: "Model", value: "M1" }], applications: ["Fabrication"], options: ["Guard"] },
  });
  content.migrationStatus = "ready";
  content.reviewNotes = [];
  return content;
}

describe("product detail publication boundary", () => {
  it("rejects needs-review drafts and mismatched page slugs before publication", () => {
    const content = fixture();
    content.migrationStatus = "needs-review";
    content.reviewNotes = ["Confirm the technical data."];
    expect(productDetailPublicationIssues(productDetailDocument(content), "product-machine-1")).toContain("Product detail migration must be reviewed before publication.");

    content.migrationStatus = "ready";
    content.reviewNotes = [];
    expect(productDetailPublicationIssues(productDetailDocument(content), "product-other-machine")).toContain("Product detail slug does not match its page URL.");
  });

  it("selects only a complete ready unified snapshot for the matching database product", () => {
    const content = fixture();
    expect(resolvePublishedProductDetail(productDetailDocument(content), "machine-1", "machine-1")).toEqual(content);
    expect(resolvePublishedProductDetail(productDetailDocument(content), "machine-1", "different-product-id")).toBeNull();

    content.migrationStatus = "needs-review";
    expect(resolvePublishedProductDetail(productDetailDocument(content), "machine-1", "machine-1")).toBeNull();
    expect(resolvePublishedProductDetail(null, "machine-1", "machine-1")).toBeNull();
  });

  it("builds indexable canonical and social metadata from the published builder content", () => {
    const content = fixture();
    content.seo.title = "Machine One | ZYRON";
    content.seo.description = "Verified SEO description.";
    const metadata = productDetailMetadata(content);
    expect(metadata).toMatchObject({
      title: "Machine One | ZYRON",
      description: "Verified SEO description.",
      alternates: { canonical: "https://www.zyroncnc.com/products/machine-1" },
      robots: { index: true, follow: true },
    });
    expect(JSON.stringify(metadata.openGraph)).toContain("/products/machine-1.png");
  });

  it.each([
    {
      slug: "compact-electric-shearing-machine",
      name: "Small Electric Shearing Machine",
      title: "Small Electric Shearing Machine | ZYRON",
      description: "Compact electric sheet metal shears for small workshops and thin-sheet cutting. Explore Q11G models from 600 to 2500 mm and request pricing.",
    },
    {
      slug: "energy-saving-electric-shearing-machine",
      name: "Energy-Saving Electric Shearing Machine",
      title: "Energy-Saving Electric Shearing Machine | ZYRON",
      description: "Explore Q11G electric sheet metal shears with a mechanical drive, adjustable backgauge and energy-conscious operation. Compare models and configurations.",
    },
    {
      slug: "hydraulic-swing-beam-shear",
      name: "Hydraulic Swing Beam Shearing Machine",
      title: "Hydraulic Swing Beam Shearing Machine | ZYRON",
      description: "Explore QC12Y hydraulic swing beam shears with adjustable blade clearance, NC backgauge positioning and reliable hydraulic cutting. Request a quote.",
    },
    {
      slug: "foot-shear",
      name: "Foot Operated Shearing Machine",
      title: "Foot Operated Shearing Machine & Manual Shear | ZYRON",
      description: "Explore Q11 manual foot-operated sheet metal shears in 1000, 1300 and 1500 mm widths. No electricity required. Compare models and request pricing.",
    },
  ])("repairs contaminated metadata for $slug without relying on a database rewrite", ({ slug, name, title, description }) => {
    const content = fixture(slug, name);
    content.seo.title = "Hydraulic Guillotine Shearing Machine | ZYRON";
    content.seo.description = "Explore the ZYRON hydraulic guillotine shearing machine, its rigid welded frame, guided blade beam, material capability, options, applications and verified technical specifications.";
    content.seo.canonical = `/products/${slug}`;

    const metadata = productDetailMetadata(content);

    expect(metadata).toMatchObject({
      title,
      description,
      alternates: { canonical: slug === "compact-electric-shearing-machine"
        ? "https://www.zyroncnc.com/products/small-electric-shearing-machine"
        : `https://www.zyroncnc.com/products/${slug}` },
      openGraph: {
        title,
        description,
        url: slug === "compact-electric-shearing-machine"
          ? "https://www.zyroncnc.com/products/small-electric-shearing-machine"
          : `https://www.zyroncnc.com/products/${slug}`,
      },
      twitter: { title, description },
    });
  });

  it.each([
    "compact-electric-shearing-machine",
    "energy-saving-electric-shearing-machine",
    "hydraulic-swing-beam-shear",
  ])("preserves administrator-authored SEO where allowed while enforcing each self-canonical for %s", (slug) => {
    const content = fixture(slug, "Editable Machine");
    content.seo.title = "Administrator SEO Title | ZYRON";
    content.seo.description = "Administrator-authored product metadata.";
    content.seo.canonical = "/products/hydraulic-guillotine-shear";

    expect(productDetailMetadata(content)).toMatchObject({
      title: slug === "compact-electric-shearing-machine" ? "Small Electric Shearing Machine | ZYRON" : content.seo.title,
      description: content.seo.description,
      alternates: { canonical: slug === "compact-electric-shearing-machine"
        ? "https://www.zyroncnc.com/products/small-electric-shearing-machine"
        : `https://www.zyroncnc.com/products/${slug}` },
      openGraph: {
        title: slug === "compact-electric-shearing-machine" ? "Small Electric Shearing Machine | ZYRON" : content.seo.title,
        description: content.seo.description,
        url: slug === "compact-electric-shearing-machine"
          ? "https://www.zyroncnc.com/products/small-electric-shearing-machine"
          : `https://www.zyroncnc.com/products/${slug}`,
      },
      twitter: {
        title: slug === "compact-electric-shearing-machine" ? "Small Electric Shearing Machine | ZYRON" : content.seo.title,
        description: content.seo.description,
      },
    });
  });

  it("publishes the corrected foot shearing machine SEO without changing page content", () => {
    const content = fixture("foot-shear", "Foot Shear");
    content.seo.title = "Foot Shear | ZYRON Heavy Industry";
    content.seo.description = "Manual straight cutting for light-gauge sheet metal with foot-pedal control and no electrical power.";
    content.seo.canonical = "/products/foot-shear";

    expect(productDetailMetadata(content)).toMatchObject({
      title: "Foot Operated Shearing Machine & Manual Shear | ZYRON",
      description: "Explore Q11 manual foot-operated sheet metal shears in 1000, 1300 and 1500 mm widths. No electricity required. Compare models and request pricing.",
      alternates: { canonical: "https://www.zyroncnc.com/products/foot-shear" },
      openGraph: {
        title: "Foot Operated Shearing Machine & Manual Shear | ZYRON",
        description: "Explore Q11 manual foot-operated sheet metal shears in 1000, 1300 and 1500 mm widths. No electricity required. Compare models and request pricing.",
        url: "https://www.zyroncnc.com/products/foot-shear",
      },
      twitter: {
        title: "Foot Operated Shearing Machine & Manual Shear | ZYRON",
        description: "Explore Q11 manual foot-operated sheet metal shears in 1000, 1300 and 1500 mm widths. No electricity required. Compare models and request pricing.",
      },
    });
  });

  it("publishes the approved hydraulic guillotine metadata copy while normalizing its canonical URL", () => {
    const content = fixture("hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine");
    content.seo.title = "Hydraulic Guillotine Shearing Machine | ZYRON";
    content.seo.description = "Explore the ZYRON hydraulic guillotine shearing machine, its rigid welded frame, guided blade beam, material capability, options, applications and verified technical specifications.";
    content.seo.canonical = "/products/hydraulic-guillotine-shear";

    expect(productDetailMetadata(content)).toMatchObject({
      title: "Hydraulic Guillotine Shearing Machine | ZYRON",
      description: "Explore QC11K hydraulic guillotine shears with guided blade movement, adjustable blade clearance and rake angle. Compare models and request a quote.",
      alternates: { canonical: "https://www.zyroncnc.com/products/hydraulic-guillotine-shear" },
      openGraph: {
        title: "Hydraulic Guillotine Shearing Machine | ZYRON",
        description: "Explore QC11K hydraulic guillotine shears with guided blade movement, adjustable blade clearance and rake angle. Compare models and request a quote.",
        url: "https://www.zyroncnc.com/products/hydraulic-guillotine-shear",
      },
      twitter: {
        title: "Hydraulic Guillotine Shearing Machine | ZYRON",
        description: "Explore QC11K hydraulic guillotine shears with guided blade movement, adjustable blade clearance and rake angle. Compare models and request a quote.",
      },
    });
  });
});
