import { describe, expect, it } from "vitest";

import { SHEARING_SERIES_METADATA } from "@/lib/category-page/shearing-metadata";

describe("shearing series metadata", () => {
  it("uses the approved category search intent without duplicating the brand", () => {
    expect(SHEARING_SERIES_METADATA).toEqual({
      title: "Shearing Machines & Sheet Metal Shears | ZYRON",
      description: "Explore ZYRON manual, electric and hydraulic shearing machines. Compare cutting capacities, machine types and specifications to find the right sheet metal shear.",
    });
    expect(SHEARING_SERIES_METADATA.title.match(/ZYRON/g)).toHaveLength(1);
  });
});
