import { describe, expect, it } from "vitest";

import { categoryOverviewContentSchema } from "@/lib/category-page/schemas";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import {
  SHEARING_OVERVIEW_DESIGN_CONTENT,
  applyShearingOverviewDiagramToDocument,
  upgradeShearingOverviewContent,
} from "@/lib/category-page/shearing-overview";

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
  image: "/_optimized/products/shearing/small-electric/showcase/front-left.webp",
  imageAlt: "ZYRON shearing machine for straight sheet metal cutting",
  imageCaption: "Cutting Applications",
  principleImage: "/_optimized/products/shearing/small-electric/details/high-alloy-tool-steel-blade-clean.webp",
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
    expect(upgraded.image).toBe("/_optimized/products/shearing/overview/guillotine-vs-swing-beam-shear-cutting-mechanism.webp");
    expect(upgraded.diagramPosition).toBe("CENTER");
    expect(upgraded.diagramAspectRatio).toBe("1672 / 941");
    expect(upgraded.paragraphs).toHaveLength(2);
    expect(upgraded.diagramAnnotations).toHaveLength(10);
    expect(upgraded.diagramAnnotations).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "guillotine-caption", text: "Guillotine", kind: "CAPTION" }),
      expect.objectContaining({ id: "swing-beam-caption", text: "Swing beam shear", kind: "CAPTION" }),
      expect.objectContaining({ id: "swing-beam-blade-gap", text: "Blade Gap", xPercent: 79.7, yPercent: 65.8 }),
    ]));
    expect(upgraded.diagramAnnotations.filter(({ kind }) => kind === "CAPTION"))
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ text: "Guillotine", size: "COMPACT" }),
        expect.objectContaining({ text: "Swing beam shear", size: "COMPACT" }),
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

  it("accepts an editable diagram aspect ratio and rejects an invalid ratio", () => {
    const upgraded = categoryOverviewContentSchema.parse(
      upgradeShearingOverviewContent(legacyShearingOverview),
    );

    expect(categoryOverviewContentSchema.safeParse({
      ...upgraded,
      diagramAspectRatio: "1920 / 1080",
    }).success).toBe(true);
    expect(categoryOverviewContentSchema.safeParse({
      ...upgraded,
      diagramAspectRatio: "auto",
    }).success).toBe(false);
  });

  it("updates only the overview presentation in an existing Shearing page", () => {
    const document = createDefaultCategoryPageDocument({
      id: "category-shearing",
      slug: "shearing-machines",
      name: "Shearing Machines",
      summary: "Cutting machines",
      description: "Cutting machines",
      heroImage: "/hero.png",
      capability: "Sheet Metal Cutting",
    }, []);
    const current = {
      ...document,
      nodes: document.nodes.map((node) => node.type === "CATEGORY_HERO"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this hero" } }
        : node.type === "CATEGORY_OVERVIEW"
          ? { ...node, content: { ...(node.content as Record<string, unknown>), title: "Keep this overview title", image: "/old.png" } }
          : node),
    };
    const next = applyShearingOverviewDiagramToDocument(current);

    expect(next.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ title: "Keep this hero" });
    expect(next.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")?.content).toMatchObject({
      title: "Keep this overview title",
      image: SHEARING_OVERVIEW_DESIGN_CONTENT.image,
      diagramPosition: "CENTER",
      diagramAnnotations: SHEARING_OVERVIEW_DESIGN_CONTENT.diagramAnnotations,
    });
    expect(applyShearingOverviewDiagramToDocument(next)).toEqual(next);
  });

  it("updates only the stable primary overview and preserves another overview module", () => {
    const document = createDefaultCategoryPageDocument({
      id: "category-shearing",
      slug: "shearing-machines",
      name: "Shearing Machines",
      summary: "Cutting machines",
      description: "Cutting machines",
      heroImage: "/hero.png",
      capability: "Sheet Metal Cutting",
    }, []);
    const primary = document.nodes.find((node) => node.id === "category-overview")!;
    const secondary = {
      ...primary,
      id: "secondary-overview",
      content: {
        ...(primary.content as Record<string, unknown>),
        anchorId: "secondary-overview",
        title: "Keep secondary overview",
        image: "/secondary.png",
      },
    };
    const current = { ...document, nodes: [...document.nodes, secondary] };

    const next = applyShearingOverviewDiagramToDocument(current);

    expect(next.nodes.find((node) => node.id === "category-overview")?.content).toMatchObject({
      image: SHEARING_OVERVIEW_DESIGN_CONTENT.image,
    });
    expect(next.nodes.find((node) => node.id === "secondary-overview")).toEqual(secondary);
  });

  it("rejects a document without the stable primary overview", () => {
    const document = createDefaultCategoryPageDocument({
      id: "category-shearing",
      slug: "shearing-machines",
      name: "Shearing Machines",
      summary: "Cutting machines",
      description: "Cutting machines",
      heroImage: "/hero.png",
      capability: "Sheet Metal Cutting",
    }, []);
    const withoutPrimary = {
      ...document,
      nodes: document.nodes.filter((node) => node.id !== "category-overview"),
    };

    expect(() => applyShearingOverviewDiagramToDocument(withoutPrimary))
      .toThrow("Primary Shearing overview module not found");
  });
});
