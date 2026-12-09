import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import {
  BENDING_OVERVIEW_DIAGRAM_CONTENT,
  applyBendingOverviewDiagram,
  applyBendingOverviewDiagramToDocument,
} from "@/lib/category-page/bending-overview";
import { categoryOverviewContentSchema } from "@/lib/category-page/schemas";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-bending",
  slug: "bending-machines",
  name: "Bending Machines",
  summary: "Press brakes and sheet metal folding machines.",
  description: "Press brakes and sheet metal folding machines.",
  heroImage: "/products/bending/hero.png",
  capability: "Sheet Metal Bending",
};

describe("bending overview diagram", () => {
  it("uses the supplied centered diagram and all nine reference annotations", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const overview = document.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")!;
    const content = categoryOverviewContentSchema.parse(overview.content);

    expect(content.image).toBe("/_optimized/products/bending/overview/press-brake-vs-sheet-metal-folding-machine.webp");
    expect(content.imageAlt).toBe("Press brake bending and sheet metal folding principles");
    expect(content.diagramPosition).toBe("CENTER");
    expect(content.diagramAspectRatio).toBe("1774 / 887");
    expect(content.diagramAnnotations).toHaveLength(9);
    expect(content.diagramAnnotations.map(({ text }) => text)).toEqual([
      "Punch",
      "Plate",
      "V-Die",
      "Press Brake",
      "Upper Tool",
      "Plate",
      "Folding\nDirection",
      "Folding Beam",
      "Sheet Metal Folding Machine",
    ]);
    expect(content.diagramAnnotations.filter(({ kind }) => kind === "CAPTION"))
      .toEqual(expect.arrayContaining([
        expect.objectContaining({ text: "Press Brake", size: "COMPACT" }),
        expect.objectContaining({ text: "Sheet Metal Folding Machine", size: "COMPACT" }),
      ]));
    expect(content.diagramAnnotations).toEqual(BENDING_OVERVIEW_DIAGRAM_CONTENT.diagramAnnotations);
  });

  it("updates only the image presentation while preserving administrator-authored copy", () => {
    const content = {
      enabled: true,
      anchorId: "overview",
      navigationLabel: "Overview",
      showInNavigation: true,
      eyebrow: "PRESS BRAKE & SHEET METAL FOLDING OVERVIEW",
      title: "Editor-authored title",
      description: "Editor-authored description",
      definition: "Editor-authored definition",
      workingPrinciple: "Editor-authored principle",
      advantages: [],
      applications: [],
      facts: [],
      paragraphs: ["Editor paragraph one", "Editor paragraph two"],
      applicationCards: [],
      image: "/old-image.png",
      imageAlt: "Old image",
      imageCaption: "",
      principleImage: "",
      principleImageAlt: "",
      layout: "SHEARING_DIAGRAM" as const,
      diagramPosition: "TOP" as const,
      diagramAnnotations: [],
    };

    const upgraded = categoryOverviewContentSchema.parse(applyBendingOverviewDiagram(content));

    expect(upgraded.title).toBe("Editor-authored title");
    expect(upgraded.paragraphs).toEqual(["Editor paragraph one", "Editor paragraph two"]);
    expect(upgraded.image).toBe(BENDING_OVERVIEW_DIAGRAM_CONTENT.image);
    expect(upgraded.diagramPosition).toBe("CENTER");
    expect(upgraded.diagramAnnotations).toHaveLength(9);
  });

  it("changes only the overview node in an existing page document", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const customHero = { ...document.nodes[0], content: { ...(document.nodes[0].content as Record<string, unknown>), title: "Keep this hero" } };
    const current = { ...document, nodes: [customHero, ...document.nodes.slice(1)] };
    const next = applyBendingOverviewDiagramToDocument(current);

    expect(next.nodes[0]).toEqual(customHero);
    expect(next.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")?.content).toMatchObject({
      image: BENDING_OVERVIEW_DIAGRAM_CONTENT.image,
      diagramPosition: "CENTER",
      diagramAnnotations: BENDING_OVERVIEW_DIAGRAM_CONTENT.diagramAnnotations,
    });
  });
});
