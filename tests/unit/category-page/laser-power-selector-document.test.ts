import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { categoryShearingSelectorContentSchema } from "@/lib/category-page/schemas";

describe("laser category power selector document", () => {
  it("creates a database-backed calculator module with the audited reference table and no fabricated process records", () => {
    const document = createDefaultCategoryPageDocument({
      id: "laser-category",
      slug: "laser-cutting-machines",
      name: "Laser Cutting Machines",
      summary: "Laser cutting",
      description: "Laser cutting machines",
      heroImage: "/laser.png",
      capability: "Fiber Laser Cutting",
    }, []);
    const selector = document.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR");
    const parsed = categoryShearingSelectorContentSchema.parse(selector?.content);

    expect(parsed.layout).toBe("LASER_POWER_CALCULATOR");
    expect(parsed.title).toBe("Fiber Laser Cutting Power Calculator");
    expect(parsed.laserCalculator?.referenceTable).toHaveLength(10);
    expect(parsed.laserCalculator?.processRecords).toEqual([]);
  });
});
