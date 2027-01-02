import { describe, expect, it } from "vitest";
import { GET } from "@/app/product-gone/route";
import { retiredProductPaths } from "@/data/retired-products";
import { sanitizeRetiredReferences } from "@/scripts/retire-three-products";
import { isRetirementRelease, productRetirementReleaseCommit } from "@/lib/deployment/product-retirement-release-gate";
import { products } from "@/data/products";
import nextConfig from "@/next.config";

describe("exact product retirement", () => {
  it("runs the destructive job only on the approved production release", () => {
    const production = {
      VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_ID: "prj_GmiWz8KfDW6rirpx6cQhHGjMEIsg",
      VERCEL_GIT_COMMIT_MESSAGE: productRetirementReleaseCommit,
    };
    expect(isRetirementRelease(production)).toBe(true);
    expect(isRetirementRelease({ ...production, VERCEL_ENV: "preview" })).toBe(false);
    expect(isRetirementRelease({ ...production, VERCEL_GIT_COMMIT_REF: "feature" })).toBe(false);
    expect(isRetirementRelease({ ...production, VERCEL_GIT_COMMIT_MESSAGE: "Other release" })).toBe(false);
    expect(isRetirementRelease({ ...production, VERCEL_PROJECT_ID: "another-project" })).toBe(false);
  });

  it("does not register the products in fallback catalogue; retires their five URLs", async () => {
    expect(products.filter(({ id }) => retiredProductPaths.includes(`/products/${id}`))).toEqual([]);
    expect(GET().status).toBe(410);
    expect(await nextConfig.rewrites?.()).toEqual(expect.arrayContaining(retiredProductPaths.map((source) => ({ source, destination: "/product-gone" }))));
  });

  it("prunes catalogue and navigation references without changing siblings or table alignment", () => {
    const old = retiredProductPaths[1];
    const live = { label: "Keep", href: "/products/single-table-fiber-laser-cutting-machine" };
    const external = { href: `https://example.com${old}` };
    const reference = { productId: "retired-verified-id" };
    const input = {
      nodes: [{ type: "HERO", ctaHref: old, ctaLabel: "Visit product" }],
      primary: [{ label: "Products", children: [live, { href: `https://www.zyroncnc.com${old}/#specs` }] }],
      items: [live, reference, external], comparison: {
        headers: ["Parameter", "Exchange-Table Fiber Laser Cutting Machine", "Keep"],
        rows: [["Power", "retired value", "surviving value"]],
      },
    };
    expect(sanitizeRetiredReferences(input, new Set(["retired-verified-id"]))).toEqual({
      nodes: [{ type: "HERO", ctaHref: "", ctaLabel: "" }],
      primary: [{ label: "Products", children: [live] }],
      items: [live, external], comparison: {
        headers: ["Parameter", "Keep"], rows: [["Power", "surviving value"]],
      },
    });
  });

  it("unlinks article text and shared images without deleting the content", () => {
    const old = retiredProductPaths[0];
    const result = sanitizeRetiredReferences({
      relatedProductIds: ["retired-id", "preserved-id"],
      content: [
        { type: "text", text: "Preserve editorial text", marks: [{ type: "link", attrs: { href: old } }, { type: "bold" }] },
        { type: "newsWidget", attrs: { widget: { kind: "product", productId: "retired-id" } } },
      ],
      images: [{ src: "/shared-photo.webp", href: old }],
    }, new Set(["retired-id"]));
    expect(result).toEqual({
      relatedProductIds: ["preserved-id"],
      content: [{ type: "text", text: "Preserve editorial text", marks: [{ type: "bold" }] }],
      images: [{ src: "/shared-photo.webp" }],
    });
  });
});
