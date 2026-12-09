import { access, stat } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import {
  DEFAULT_PRODUCTION_SOLUTIONS_CONTENT,
  ensureProductionSolutionsNode,
  normalizeProductionSolutionsContent,
  productionSolutionsContentSchema,
} from "@/lib/production-solutions/config";
import type { PageDocument } from "@/lib/page-builder/schema";

const expectedTitles = [
  "Automated Shearing Line Solution",
  "Automated Bending Solution",
  "Automated Laser Cutting Solution",
  "Automated Plate Rolling & Welding Solution",
  "Automated Stamping Solution",
  "Automated Shredding Solution",
];

const expectedImages = [
  "/_optimized/products/production-solutions/automated-shearing-line.webp",
  "/_optimized/products/production-solutions/automated-bending.webp",
  "/_optimized/products/production-solutions/automated-laser-cutting.webp",
  "/_optimized/products/production-solutions/automated-plate-rolling-welding.webp",
  "/_optimized/products/production-solutions/automated-stamping.webp",
  "/_optimized/products/production-solutions/automated-shredding.webp",
];

const retiredLaserMarker = {
  id: "fms-control-system",
  enabled: true,
  order: 9,
  label: "FMS Control System",
  labelZh: "智能控制系统",
  labelX: 61,
  labelY: 72,
  lineStartX: 61,
  lineStartY: 72,
  anchorX: 60.5,
  anchorY: 80,
};

describe("productionSolutionsContentSchema", () => {
  it("provides six approved solutions with the exact process counts and shared typography scale", () => {
    const parsed = productionSolutionsContentSchema.parse(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);

    expect(parsed.enabled).toBe(true);
    expect(parsed.eyebrow).toBe("04 / COMPLETE PRODUCTION SOLUTIONS");
    expect(parsed.title).toBe("Complete Production Solutions");
    expect(parsed.subtitle).toBe("Integrated Automation. Seamless Production. Greater Efficiency.");
    expect(parsed.ctaHref).toBe("/contact");
    expect(parsed.appearance.maxWidth).toBe(1680);
    expect(parsed.appearance.eyebrowSize).toBe(14);
    expect(parsed.appearance.titleSize).toBe(60);
    expect(parsed.appearance.descriptionSize).toBe(21);
    expect(parsed.solutions.map((solution) => solution.title)).toEqual(expectedTitles);
    expect(parsed.solutions.map((solution) => solution.image)).toEqual(expectedImages);
    expect(parsed.solutions.map((solution) => solution.annotations.length)).toEqual([6, 6, 9, 8, 7, 8]);
    expect(parsed.solutions[2].annotations.map((annotation) => annotation.id)).not.toContain("fms-control-system");
    expect(parsed.solutions.every((solution) => solution.titleZh && solution.descriptionZh)).toBe(true);
    expect(parsed.solutions.flatMap((solution) => solution.annotations).every((annotation) => annotation.labelZh)).toBe(true);
  });

  it("keeps every default marker in range with unique stable IDs", () => {
    const parsed = productionSolutionsContentSchema.parse(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    const solutionIds = parsed.solutions.map((solution) => solution.id);
    const annotationIds = parsed.solutions.flatMap((solution) => solution.annotations.map((annotation) => `${solution.id}:${annotation.id}`));

    expect(new Set(solutionIds).size).toBe(solutionIds.length);
    expect(new Set(annotationIds).size).toBe(annotationIds.length);
    for (const annotation of parsed.solutions.flatMap((solution) => solution.annotations)) {
      expect(annotation.labelX).toBeGreaterThanOrEqual(0);
      expect(annotation.labelX).toBeLessThanOrEqual(100);
      expect(annotation.labelY).toBeGreaterThanOrEqual(0);
      expect(annotation.labelY).toBeLessThanOrEqual(100);
      expect(annotation.lineStartX).toBeGreaterThanOrEqual(0);
      expect(annotation.lineStartX).toBeLessThanOrEqual(100);
      expect(annotation.lineStartY).toBeGreaterThanOrEqual(0);
      expect(annotation.lineStartY).toBeLessThanOrEqual(100);
      expect(annotation.anchorX).toBeGreaterThanOrEqual(0);
      expect(annotation.anchorX).toBeLessThanOrEqual(100);
      expect(annotation.anchorY).toBeGreaterThanOrEqual(0);
      expect(annotation.anchorY).toBeLessThanOrEqual(100);
    }
  });

  it("rejects remote media, unsafe CTA links, duplicate IDs, and invalid coordinates", () => {
    const remote = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    remote.solutions[0].image = "https://competitor.example/line.png";
    const unsafe = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    unsafe.ctaHref = "javascript:alert(1)";
    const duplicateSolution = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    duplicateSolution.solutions[1].id = duplicateSolution.solutions[0].id;
    const duplicateMarker = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    duplicateMarker.solutions[0].annotations[1].id = duplicateMarker.solutions[0].annotations[0].id;
    const invalidCoordinate = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    invalidCoordinate.solutions[0].annotations[0].anchorX = 101;

    expect(productionSolutionsContentSchema.safeParse(remote).success).toBe(false);
    expect(productionSolutionsContentSchema.safeParse(unsafe).success).toBe(false);
    expect(productionSolutionsContentSchema.safeParse(duplicateSolution).success).toBe(false);
    expect(productionSolutionsContentSchema.safeParse(duplicateMarker).success).toBe(false);
    expect(productionSolutionsContentSchema.safeParse(invalidCoordinate).success).toBe(false);
  });

  it("normalizes solution and marker order without changing stable IDs or publication state", () => {
    const input = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    input.solutions = [
      { ...input.solutions[2], order: 9, status: "draft" },
      { ...input.solutions[0], order: 4 },
      { ...input.solutions[1], order: 1 },
    ];
    input.solutions[0].annotations = [
      { ...input.solutions[0].annotations[1], order: 8 },
      { ...input.solutions[0].annotations[0], order: 2 },
    ];

    const normalized = normalizeProductionSolutionsContent(input);

    expect(normalized.solutions.map((solution) => solution.id)).toEqual([
      "automated-bending",
      "automated-shearing-line",
      "automated-laser-cutting",
    ]);
    expect(normalized.solutions.map((solution) => solution.order)).toEqual([0, 1, 2]);
    expect(normalized.solutions[2].status).toBe("draft");
    expect(normalized.solutions[2].annotations.map((annotation) => annotation.order)).toEqual([0, 1]);
  });

  it("removes the retired laser FMS control marker from previously saved content", () => {
    const input = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    input.solutions[2].annotations.push(retiredLaserMarker);

    const normalized = normalizeProductionSolutionsContent(input);

    expect(normalized.solutions[2].annotations).toHaveLength(9);
    expect(normalized.solutions[2].annotations.map((annotation) => annotation.id)).not.toContain("fms-control-system");
  });

  it("injects one production solutions node and remains idempotent", () => {
    const document: PageDocument = { schemaVersion: 1, nodes: [] };
    const once = ensureProductionSolutionsNode(document);
    const twice = ensureProductionSolutionsNode(once);

    expect(once.nodes).toHaveLength(1);
    expect(once.nodes[0]).toMatchObject({
      id: "products-production-solutions",
      type: "PRODUCT_PRODUCTION_SOLUTIONS",
      placement: "REPLACE_LEGACY",
    });
    expect(twice.nodes).toHaveLength(1);
  });

  it("cleans the retired laser marker when opening an existing production solutions node", () => {
    const legacyContent = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    legacyContent.solutions[2].annotations.push(retiredLaserMarker);
    const document: PageDocument = {
      schemaVersion: 1,
      nodes: [{
        id: "products-production-solutions",
        type: "PRODUCT_PRODUCTION_SOLUTIONS",
        placement: "REPLACE_LEGACY",
        content: legacyContent,
      }],
    };

    const ensured = ensureProductionSolutionsNode(document);
    const parsed = productionSolutionsContentSchema.parse(ensured.nodes[0].content);

    expect(parsed.solutions[2].annotations).toHaveLength(9);
    expect(parsed.solutions[2].annotations.map((annotation) => annotation.id)).not.toContain("fms-control-system");
  });

  it("ships six optimized 1920 by 682 production-line images", async () => {
    for (const image of expectedImages) {
      const path = join(process.cwd(), "public", image);
      await access(path);
      const metadata = await sharp(path).metadata();
      const file = await stat(path);
      expect(metadata).toMatchObject({ width: 1920, height: 682, format: "webp" });
      expect(file.size).toBeGreaterThan(20_000);
    }
  });
});
