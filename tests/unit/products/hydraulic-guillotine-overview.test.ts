import { describe, expect, it } from "vitest";

import { products } from "@/data/products";

describe("hydraulic guillotine product overview", () => {
  it("does not seed the removed category-level overview facts onto this product", () => {
    const hydraulicGuillotine = products.find((product) => product.id === "hydraulic-guillotine-shear");
    const swingBeam = products.find((product) => product.id === "hydraulic-swing-beam-shear");

    expect(hydraulicGuillotine?.specs).toEqual([]);
    expect(swingBeam?.specs.length).toBeGreaterThan(0);
  });
});
