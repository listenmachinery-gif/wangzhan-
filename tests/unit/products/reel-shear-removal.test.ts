import { describe, expect, it } from "vitest";

import { legacyProductRedirects, products } from "@/data/products";
import { shouldRunReelShearRemoval } from "@/lib/deployment/reel-shear-removal-gate";
import { sanitizeProductReferences } from "@/scripts/remove-reel-shear-product";

const productId = "production-product-id";
const productSlug = "reel-shear-beading-machine";

describe("Reel Shear Beading Machine removal", () => {
  it("removes the product and its legacy aliases from the public catalogue", () => {
    expect(products.some((product) => product.id === productSlug)).toBe(false);
    expect(legacyProductRedirects.some((redirect) => [
      "/products/slitting-and-beading-machine",
      "/products/roller-shear-beading-machine",
    ].includes(redirect.source))).toBe(false);
  });

  it("requires the exact one-time production authorization", () => {
    expect(shouldRunReelShearRemoval({})).toBe(false);
    expect(shouldRunReelShearRemoval({ VERCEL_ENV: "preview", ZYRON_REEL_SHEAR_REMOVAL: "APPROVED_2026_12_01" })).toBe(false);
    expect(shouldRunReelShearRemoval({ VERCEL_ENV: "production", ZYRON_REEL_SHEAR_REMOVAL: "wrong" })).toBe(false);
    expect(shouldRunReelShearRemoval({ VERCEL_ENV: "production", ZYRON_REEL_SHEAR_REMOVAL: "APPROVED_2026_12_01" })).toBe(true);
  });

  it("removes exact product cards without changing unrelated content", () => {
    const input = {
      nodes: [{
        id: "products",
        content: {
          manualItems: [
            { id: productId, productId, name: "Reel Shear Beading Machine", href: `/products/${productSlug}` },
            { id: "keep", productId: "keep", name: "Foot Shear", href: "/products/foot-shear" },
          ],
        },
      }],
    };

    expect(sanitizeProductReferences(input, { productId, productSlug })).toEqual({
      nodes: [{
        id: "products",
        content: {
          manualItems: [{ id: "keep", productId: "keep", name: "Foot Shear", href: "/products/foot-shear" }],
        },
      }],
    });
  });
});
