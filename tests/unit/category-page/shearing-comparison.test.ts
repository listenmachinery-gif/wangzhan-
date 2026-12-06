import { describe, expect, it } from "vitest";

import { categoryComparisonContentSchema } from "@/lib/category-page/schemas";
import { upgradeShearingComparisonContent } from "@/lib/category-page/shearing-comparison";

const legacyComparison = {
  enabled: true,
  anchorId: "machine-comparison",
  navigationLabel: "Machine Comparison",
  showInNavigation: true,
  eyebrow: "MACHINE COMPARISON",
  title: "Find the Right Shearing Technology for Your Production.",
  description: "Compare our five shearing machine types, from manual foot-operated shears to electric and hydraulic shears, to identify the most suitable metal shearing equipment for your production requirements.",
  products: Array.from({ length: 5 }, (_, index) => ({
    id: `product-${index + 1}`,
    name: `Machine ${index + 1}`,
    image: `/machine-${index + 1}.png`,
    imageAlt: `Machine ${index + 1}`,
    href: `/products/machine-${index + 1}`,
  })),
  comparison: {
    headers: ["Comparison", "Foot Shearing Machine", "Small Electric Shearing Machine", "Energy-Saving Electric Shearing Machine", "Hydraulic Swing Beam Shearing Machine", "Hydraulic Guillotine Shearing Machine"],
    rows: [
      ["Drive Type", "Manual", "Electric", "Electric", "Hydraulic", "Hydraulic"],
      ["Operation", "Foot-Pedal", "Electromechanical", "Electromechanical", "Hydraulic", "Hydraulic"],
      ["Typical Production", "Occasional Processing", "Small-Batch Production", "Daily Batch Production", "Regular Production", "Higher-Duty Production"],
      ["Key Advantage", "No Electrical Power Required", "Compact Design", "Reduced Idle Energy Use*", "Versatile Hydraulic Cutting", "Guided Guillotine Structure"],
      ["Typical Customers", "Small Workshops", "Small Factories", "Daily Processing Workshops", "Sheet Metal Fabrication Plants", "Industrial Plate Processing Plants"],
    ],
  },
  disclaimer: "This table compares product positioning, not standardized performance specifications. Actual cutting capacity must be confirmed according to the specific machine model, material strength, thickness and cutting length.",
  secondaryDisclaimer: "*Idle energy savings depend on the drive configuration and operating conditions.",
  ctaTitle: "Not sure which machine fits your application?",
  ctaDescription: "Compare your material, required cutting thickness, working width and production volume with our engineering team.",
  ctaLabel: "GET MACHINE RECOMMENDATION",
  ctaHref: "#selection-guide",
};

describe("shearing comparison content", () => {
  it("upgrades the exact legacy comparison to the supplied six-row matrix", () => {
    const upgraded = categoryComparisonContentSchema.parse(
      upgradeShearingComparisonContent(legacyComparison),
    );

    expect(upgraded.layout).toBe("SHEARING_MATRIX");
    expect(upgraded.comparison.rows).toHaveLength(6);
    expect(upgraded.comparison.rows[0]).toEqual(["Drive System", "Manual", "Motor Driven", "Efficient Motor Drive", "Hydraulic", "Hydraulic"]);
    expect(upgraded.comparison.rows[5]).toEqual(["Key Advantage", "Compact & Economical", "Easy Operation", "Lower Energy Consumption", "Reliable & Versatile", "Powerful & Precise"]);
    expect(upgraded.disclaimer).toBe("Selection depends on material thickness, cutting length, accuracy and production demand.");
    expect(upgraded.secondaryDisclaimer).toBe("");
  });

  it("preserves intentionally edited and non-Shearing comparison content", () => {
    const edited = { ...legacyComparison, title: "Editor-authored comparison" };
    const otherCategory = { ...legacyComparison, anchorId: "bending-comparison" };

    expect(upgradeShearingComparisonContent(edited)).toEqual(edited);
    expect(upgradeShearingComparisonContent(otherCategory)).toEqual(otherCategory);
  });
});
