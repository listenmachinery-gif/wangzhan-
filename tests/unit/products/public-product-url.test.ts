import { describe, expect, it } from "vitest";

import {
  normalizeProductHref,
  productDataSlugForPublicSlug,
  productPublicPath,
  productPublicSlug,
  productPublicUrl,
} from "@/lib/products/public-product-url";

describe("public product URLs", () => {
  it("keeps the existing CMS slug while exposing the small electric product at its new URL", () => {
    expect(productDataSlugForPublicSlug("small-electric-shearing-machine")).toBe("compact-electric-shearing-machine");
    expect(productPublicSlug("compact-electric-shearing-machine")).toBe("small-electric-shearing-machine");
    expect(productPublicPath("compact-electric-shearing-machine")).toBe("/products/small-electric-shearing-machine");
    expect(productPublicUrl("compact-electric-shearing-machine")).toBe("https://www.zyroncnc.com/products/small-electric-shearing-machine");
  });

  it("normalizes only the exact legacy product URL and preserves its query or fragment", () => {
    expect(normalizeProductHref("/products/compact-electric-shearing-machine")).toBe("/products/small-electric-shearing-machine");
    expect(normalizeProductHref("/products/compact-electric-shearing-machine?source=menu")).toBe("/products/small-electric-shearing-machine?source=menu");
    expect(normalizeProductHref("/products/compact-electric-shearing-machine#overview")).toBe("/products/small-electric-shearing-machine#overview");
    expect(normalizeProductHref("/products/compact-electric-shearing-machine-accessory")).toBe("/products/compact-electric-shearing-machine-accessory");
    expect(normalizeProductHref("/products/hydraulic-guillotine-shear")).toBe("/products/hydraulic-guillotine-shear");
  });
});

