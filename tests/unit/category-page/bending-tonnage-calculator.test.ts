import { describe, expect, it } from "vitest";

import {
  BENDING_TONNAGE_CALCULATOR_CONTENT,
  applyBendingTonnageCalculatorToDocument,
} from "@/lib/category-page/bending-tonnage-calculator";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { categoryShearingSelectorContentSchema } from "@/lib/category-page/schemas";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const bendingCategory: CategoryPageCategory = {
  id: "category-bending",
  slug: "bending-machines",
  name: "Bending Machines",
  summary: "Press brakes and sheet metal folding machines",
  description: "Press brakes and sheet metal folding machines",
  heroImage: "/products/bending/hero.png",
  capability: "Sheet metal bending",
};

describe("bending tonnage calculator document", () => {
  it("uses the calculator layout and complete editable English content on the Bending page", () => {
    const document = createDefaultCategoryPageDocument(bendingCategory, []);
    const selector = document.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR");
    const content = categoryShearingSelectorContentSchema.parse(selector?.content);

    expect(content.layout).toBe("PRESS_BRAKE_TONNAGE_CALCULATOR");
    expect(content.title).toBe("Press Brake Tonnage Calculator");
    expect(content.description).toBe("Calculate the required bending force based on material strength, sheet thickness, bend length, and V-die opening.");
    expect(content.calculator).toMatchObject({
      inputTitle: "Bending Parameters",
      resultsTitle: "Calculation Results",
      recommendationTitle: "Find Your Recommended Press Brake",
      recommendationHref: "#get-a-quote",
      safetyMarginDefault: 25,
      safetyMarginMin: 0,
      safetyMarginMax: 30,
    });
    expect(content.calculator).not.toHaveProperty("methodDisclaimer");
    expect(content.calculator).not.toHaveProperty("copyResultsLabel");
    expect(content.calculator).not.toHaveProperty("copyLinkLabel");
    expect(content.calculator).not.toHaveProperty("printLabel");
    expect(content.calculator).not.toHaveProperty("copiedLabel");
    expect(content.calculator).not.toHaveProperty("sections");
    expect(content.calculator).not.toHaveProperty("faqs");
    expect(categoryShearingSelectorContentSchema.parse(BENDING_TONNAGE_CALCULATOR_CONTENT).layout).toBe("PRESS_BRAKE_TONNAGE_CALCULATOR");
  });

  it("keeps the Shearing page on its existing machine-selector layout", () => {
    const document = createDefaultCategoryPageDocument({ ...bendingCategory, id: "category-shearing", slug: "shearing-machines", name: "Shearing Machines" }, []);
    const selector = document.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR");
    const content = categoryShearingSelectorContentSchema.parse(selector?.content);

    expect(content.layout).toBe("MACHINE_SELECTOR");
    expect(content.title).toBe("Find the Right Shearing Machine for Your Production");
    expect(content.calculator).toBeUndefined();
  });

  it("updates only the selector node and is idempotent", () => {
    const document = createDefaultCategoryPageDocument(bendingCategory, []);
    const customHero = { ...document.nodes[0], content: { ...(document.nodes[0].content as Record<string, unknown>), title: "Keep this hero" } };
    const current = { ...document, nodes: [customHero, ...document.nodes.slice(1)] };
    const first = applyBendingTonnageCalculatorToDocument(current);
    const second = applyBendingTonnageCalculatorToDocument(first);

    expect(first.nodes[0]).toEqual(customHero);
    expect(first.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR")?.content).toMatchObject({
      layout: "PRESS_BRAKE_TONNAGE_CALCULATOR",
      title: "Press Brake Tonnage Calculator",
    });
    expect(second).toEqual(first);
  });

  it("rejects duplicate calculator section and FAQ ids", () => {
    const duplicateSections = structuredClone(BENDING_TONNAGE_CALCULATOR_CONTENT);
    duplicateSections.calculator!.sections = [
      { id: "duplicate", title: "First", description: "First section" },
      { id: "duplicate", title: "Second", description: "Second section" },
    ];
    const duplicateFaqs = structuredClone(BENDING_TONNAGE_CALCULATOR_CONTENT);
    duplicateFaqs.calculator!.faqs = [
      { id: "duplicate", question: "First question?", answer: "First answer" },
      { id: "duplicate", question: "Second question?", answer: "Second answer" },
    ];

    expect(categoryShearingSelectorContentSchema.safeParse(duplicateSections).success).toBe(false);
    expect(categoryShearingSelectorContentSchema.safeParse(duplicateFaqs).success).toBe(false);
  });
});
