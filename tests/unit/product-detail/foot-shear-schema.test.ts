import { describe, expect, it } from "vitest";

import { createProductDetailDraft } from "@/lib/product-detail/migration";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";

function footShearDraft() {
  return createProductDetailDraft({
    productId: "foot-shear-product",
    slug: "foot-shear",
    name: "Foot Shear",
    summary: "Foot-operated sheet shearing machine.",
    description: "Verified foot shear description.",
    categoryName: "Shearing Machines",
    image: "/_optimized/products/shearing/foot-operated-shearing-machine-transparent.webp",
    imageAlt: "ZYRON foot shearing machine",
    modules: [],
    legacy: { highlights: [], specs: [], applications: [], options: [] },
  });
}

describe("Foot Shear related product schema", () => {
  it("accepts an editable Related Machines section without requiring it on legacy pages", () => {
    const legacy = footShearDraft();
    const withRelatedMachines = {
      ...legacy,
      sections: {
        ...legacy.sections,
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
    };

    expect(productDetailPageContentSchema.safeParse(legacy).success).toBe(true);
    expect(productDetailPageContentSchema.safeParse(withRelatedMachines).success).toBe(true);
  });
});
