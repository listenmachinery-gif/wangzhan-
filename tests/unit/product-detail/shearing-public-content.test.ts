import { describe, expect, it } from "vitest";

import { resolveShearingImageAlt } from "@/lib/product-detail/shearing-public-content";

describe("shearing public image alt normalization", () => {
  it.each([
    ["Mild Steel", "Mild steel sheets for sheet metal fabrication"],
    ["Galvanized Steel", "Zinc-coated galvanized steel sheets"],
    ["Stainless Steel", "Brushed stainless steel sheets"],
    ["Aluminum", "Aluminum sheets for metal fabrication"],
    ["Copper", "Copper metal sheets"],
    ["Prepainted Steel", "Prepainted color-coated steel sheets"],
  ])("replaces a copied guillotine material alt for %s", (label, expected) => {
    expect(resolveShearingImageAlt({
      slug: "hydraulic-swing-beam-shear",
      kind: "material",
      label,
      currentAlt: `${label} suitable for a hydraulic guillotine shearing machine`,
    })).toBe(expected);
  });

  it("keeps an administrator-authored material alt that is not copied contamination", () => {
    expect(resolveShearingImageAlt({
      slug: "hydraulic-swing-beam-shear",
      kind: "material",
      label: "Mild Steel",
      currentAlt: "Close-up of the verified workshop mild-steel sample",
    })).toBe("Close-up of the verified workshop mild-steel sample");
  });

  it("uses the current product name for a copied component alt without changing the asset", () => {
    expect(resolveShearingImageAlt({
      slug: "hydraulic-swing-beam-shear",
      kind: "component",
      label: "Electrical Control System",
      currentAlt: "Electrical controls on a hydraulic guillotine shearing machine",
    })).toBe("Electrical Control System on a Hydraulic Swing Beam Shearing Machine");
  });
});
