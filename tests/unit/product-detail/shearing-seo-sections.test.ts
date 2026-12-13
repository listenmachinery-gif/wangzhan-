import { describe, expect, it } from "vitest";

import {
  shearingFaqForProduct,
  shearingRelatedProductsForProduct,
} from "@/lib/product-detail/shearing-seo-sections";

const targets = [
  "hydraulic-guillotine-shear",
  "hydraulic-swing-beam-shear",
  "energy-saving-electric-shearing-machine",
  "compact-electric-shearing-machine",
  "foot-shear",
] as const;

describe("shearing product SEO additions", () => {
  it.each(targets)("provides five unique, substantive product FAQs for %s", (slug) => {
    const faq = shearingFaqForProduct(slug);
    expect(faq).not.toBeNull();
    expect(faq?.items).toHaveLength(5);
    expect(new Set(faq?.items.map((item) => item.question)).size).toBe(5);
    expect(faq?.items.every((item) => item.answer.length >= 80)).toBe(true);
  });

  it.each([
    ["hydraulic-guillotine-shear", ["/products/hydraulic-swing-beam-shear", "/products/series/shearing-machines"]],
    ["hydraulic-swing-beam-shear", ["/products/hydraulic-guillotine-shear", "/products/energy-saving-electric-shearing-machine"]],
    ["energy-saving-electric-shearing-machine", ["/products/small-electric-shearing-machine", "/products/hydraulic-swing-beam-shear"]],
    ["compact-electric-shearing-machine", ["/products/foot-shear", "/products/energy-saving-electric-shearing-machine"]],
  ] as const)("provides direct canonical related links for %s", (slug, hrefs) => {
    expect(shearingRelatedProductsForProduct(slug)?.items.map((item) => item.href)).toEqual(hrefs);
  });

  it("does not replace the foot page's existing CMS-managed related machines", () => {
    expect(shearingRelatedProductsForProduct("foot-shear")).toBeNull();
  });
});
