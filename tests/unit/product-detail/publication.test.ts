import { describe, expect, it } from "vitest";

import { createProductDetailDraft, productDetailDocument } from "@/lib/product-detail/migration";
import { productDetailMetadata, resolvePublishedProductDetail } from "@/lib/product-detail/publication";
import { productDetailPublicationIssues } from "@/lib/product-detail/publishing";

function fixture() {
  const content = createProductDetailDraft({
    productId: "machine-1", slug: "machine-1", name: "Machine One", summary: "Verified product summary.", description: "Verified overview.", categoryName: "Machines",
    image: "/products/machine-1.png", imageAlt: "Machine One", modules: [],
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
      alternates: { canonical: "/products/machine-1" },
      robots: { index: true, follow: true },
    });
    expect(JSON.stringify(metadata.openGraph)).toContain("/products/machine-1.png");
  });
});
