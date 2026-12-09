import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import {
  LASER_OVERVIEW_DIAGRAM_CONTENT,
  applyLaserOverviewDiagram,
  applyLaserOverviewDiagramToDocument,
  upgradeLaserOverviewContent,
} from "@/lib/category-page/laser-overview";
import { categoryOverviewContentSchema } from "@/lib/category-page/schemas";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-laser",
  slug: "laser-cutting-machines",
  name: "Fiber Laser Cutting Machine Series",
  summary: "Fiber laser cutting systems.",
  description: "Fiber laser cutting systems.",
  heroImage: "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
  capability: "Precision Fiber Laser Cutting",
};

describe("fiber laser overview diagram", () => {
  it("uses the supplied centered diagram and all reference annotations", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const overview = document.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")!;
    const content = categoryOverviewContentSchema.parse(overview.content);

    expect(content.image).toBe(LASER_OVERVIEW_DIAGRAM_CONTENT.image);
    expect(content.diagramPosition).toBe("CENTER");
    expect(content.diagramAspectRatio).toBe("1447 / 1087");
    expect(content.diagramAnnotations.map(({ text }) => text)).toEqual([
      "Beam Bender\n(Mirror)",
      "Laser Focusing\nHead",
      "Nozzle",
      "Workpiece",
      "Laser generator",
      "Focusing Lens",
      "Laser beam",
      "Focal length",
      "Laser Cutting",
    ]);
  });

  it("upgrades only the exact legacy laser diagram and preserves authored copy", () => {
    const legacy = {
      enabled: true,
      anchorId: "overview",
      navigationLabel: "Overview",
      showInNavigation: true,
      eyebrow: "FIBER LASER CUTTING MACHINE SERIES OVERVIEW",
      title: "Keep this title",
      paragraphs: ["Keep paragraph one", "Keep paragraph two"],
      image: "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
      diagramAnnotations: [],
    };

    expect(upgradeLaserOverviewContent(legacy)).toMatchObject({
      title: "Keep this title",
      paragraphs: ["Keep paragraph one", "Keep paragraph two"],
      image: LASER_OVERVIEW_DIAGRAM_CONTENT.image,
      diagramPosition: "CENTER",
      diagramAnnotations: LASER_OVERVIEW_DIAGRAM_CONTENT.diagramAnnotations,
    });
    expect(applyLaserOverviewDiagram({ ...legacy, image: "/editor/custom.png" }))
      .toEqual({ ...legacy, image: "/editor/custom.png" });
  });

  it("changes only the eligible overview node in the page document", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const customHero = { ...document.nodes[0], content: { ...(document.nodes[0].content as Record<string, unknown>), title: "Keep this hero" } };
    const legacyOverview = document.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")!;
    const current = {
      ...document,
      nodes: [
        customHero,
        ...document.nodes.slice(1).map((node) => node.id === legacyOverview.id
          ? { ...node, content: { ...(node.content as Record<string, unknown>), image: "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp", diagramAnnotations: [] } }
          : node),
      ],
    };
    const next = applyLaserOverviewDiagramToDocument(current);

    expect(next.nodes[0]).toEqual(customHero);
    expect(next.nodes.find((node) => node.type === "CATEGORY_OVERVIEW")?.content).toMatchObject({
      image: LASER_OVERVIEW_DIAGRAM_CONTENT.image,
      diagramPosition: "CENTER",
      diagramAnnotations: LASER_OVERVIEW_DIAGRAM_CONTENT.diagramAnnotations,
    });
  });
});
