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
  it("uses the single-mode air-bending calculator on the Bending page", () => {
    const document = createDefaultCategoryPageDocument(bendingCategory, []);
    const selector = document.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR");
    const content = categoryShearingSelectorContentSchema.parse(selector?.content);

    expect(content.layout).toBe("PRESS_BRAKE_TONNAGE_CALCULATOR");
    expect(content.navigationLabel).toBe("Bending Force Calculator");
    expect(content.title).toBe("Press Brake Bending Force Calculator");
    expect(content.description).toBe("Estimate the required tonnage for precision air bending based on material strength, sheet thickness, bend length, and V-die opening.");
    expect(content.calculator).toMatchObject({
      tensileStrengthLabel: "Tensile Strength (MPa)",
      dieOpeningLabel: "V-Die Opening V (mm)",
      requiredForceLabel: "Required Bending Force",
      calculateLabel: "Calculate Bending Force",
    });
    expect(content.calculator?.sections).toBeUndefined();
    expect(content.calculator?.faqs).toBeUndefined();
    expect(content.calculator?.bendingMethodLabel).toBeUndefined();
    expect(content.calculator?.safetyMarginDefault).toBeUndefined();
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

  it("uses the dedicated laser power calculator while preserving its sticky-navigation label", () => {
    const document = createDefaultCategoryPageDocument({
      ...bendingCategory,
      id: "category-laser",
      slug: "laser-cutting-machines",
      name: "Laser Cutting Machines",
    }, []);
    const selector = document.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR");
    const content = categoryShearingSelectorContentSchema.parse(selector?.content);

    expect(content.layout).toBe("LASER_POWER_CALCULATOR");
    expect(content.navigationLabel).toBe("Smart Machine Selector");
    expect(content.laserCalculator?.referenceTable).toHaveLength(10);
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
      title: "Press Brake Bending Force Calculator",
    });
    expect(second).toEqual(first);
  });

  it("does not persist legacy multi-mode calculator fields", () => {
    const calculator = BENDING_TONNAGE_CALCULATOR_CONTENT.calculator as Record<string, unknown>;

    expect(calculator).not.toHaveProperty("bendingMethodLabel");
    expect(calculator).not.toHaveProperty("safetyMarginLabel");
    expect(calculator).not.toHaveProperty("copyResultsLabel");
    expect(calculator).not.toHaveProperty("sections");
    expect(calculator).not.toHaveProperty("faqs");
  });
});
