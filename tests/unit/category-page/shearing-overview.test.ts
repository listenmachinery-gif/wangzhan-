import { describe, expect, it } from "vitest";

import { categoryOverviewContentSchema } from "@/lib/category-page/schemas";
import { upgradeShearingOverviewContent } from "@/lib/category-page/shearing-overview";

const legacyShearingOverview = {
  enabled: true,
  anchorId: "overview",
  navigationLabel: "Overview",
  showInNavigation: true,
  eyebrow: "OVERVIEW",
  title: "A Complete Range of Sheet Metal Cutting Solutions",
  description: "",
  definition: "",
  workingPrinciple: "",
  advantages: [],
  applications: [],
  facts: [],
  paragraphs: [
    "A shearing machine is an essential piece of equipment in modern sheet metal fabrication. As a sheet metal cutting machine, it uses opposing cutting blades to separate metal sheets and plates along a straight line, preparing accurate blanks for subsequent manufacturing processes.",
  ],
  applicationCards: [],
  image: "/products/shearing/small-electric/showcase/front-left.webp",
  imageAlt: "ZYRON shearing machine for straight sheet metal cutting",
  imageCaption: "Cutting Applications",
  principleImage: "/products/shearing/small-electric/details/high-alloy-tool-steel-blade-clean.png",
  principleImageAlt: "Close-up of ZYRON shearing machine cutting blade",
};

describe("shearing overview content", () => {
  it("upgrades the exact legacy Shearing overview to the annotated diagram content", () => {
    const upgraded = categoryOverviewContentSchema.parse(
      upgradeShearingOverviewContent(legacyShearingOverview),
    );

    expect(upgraded.layout).toBe("SHEARING_DIAGRAM");
    expect(upgraded.eyebrow).toBe("SHEARING MACHINE OVERVIEW");
    expect(upgraded.title).toBe("What Is a Shearing Machine?");
    expect(upgraded.image).toBe("/products/shearing/overview/shearing-principle-diagram.png");
    expect(upgraded.paragraphs).toHaveLength(2);
    expect(upgraded.highlightTerms).toEqual([
      "sheet metal shear",
      "metal shearing machine",
      "metal shearing machines",
    ]);
    expect(upgraded.diagramAnnotations).toHaveLength(10);
    expect(upgraded.diagramAnnotations).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "guillotine-caption", text: "Guillotine", kind: "CAPTION" }),
      expect.objectContaining({ id: "swing-beam-caption", text: "Swing beam shear", kind: "CAPTION" }),
      expect.objectContaining({ id: "swing-beam-blade-gap", text: "Blade Gap", xPercent: 79.7, yPercent: 65.8 }),
    ]));
  });

  it("does not replace intentional overview content or another category overview", () => {
    const edited = { ...legacyShearingOverview, title: "Editor-authored overview" };
    const otherCategory = {
      ...legacyShearingOverview,
      title: "What Is a Bending Machine?",
      image: "/products/bending/overview.png",
    };

    expect(upgradeShearingOverviewContent(edited)).toEqual(edited);
    expect(upgradeShearingOverviewContent(otherCategory)).toEqual(otherCategory);
  });

  it("accepts boundary annotation positions and rejects values outside the diagram", () => {
    const upgraded = categoryOverviewContentSchema.parse(
      upgradeShearingOverviewContent(legacyShearingOverview),
    );
    const annotation = upgraded.diagramAnnotations[0];

    expect(categoryOverviewContentSchema.safeParse({
      ...upgraded,
      diagramAnnotations: [
        { ...annotation, xPercent: 0, yPercent: 100 },
      ],
    }).success).toBe(true);
    expect(categoryOverviewContentSchema.safeParse({
      ...upgraded,
      diagramAnnotations: [
        { ...annotation, xPercent: 100.1 },
      ],
    }).success).toBe(false);
  });
});
