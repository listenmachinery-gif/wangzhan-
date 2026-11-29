import { describe, expect, it } from "vitest";

import { DEFAULT_SMART_FINDER_DOCUMENT } from "@/lib/machine-finder/smart-config";
import { matchSmartFinderItems } from "@/lib/machine-finder/smart-matching";
import type { MachineFinderItem } from "@/lib/machine-finder/types";

const items: MachineFinderItem[] = [
  {
    id: "shear-1",
    slug: "electric-shear",
    name: "Small Electric Shearing Machine",
    summary: "Compact electric shearing equipment",
    categoryKey: "shearing",
    categorySlug: "shearing-machines",
    categoryName: "Shearing Machines",
    image: "/shear.png",
    imageAlt: "Electric shear",
    position: 0,
    aliases: ["electric guillotine"],
    models: [],
  },
  {
    id: "brake-1",
    slug: "press-brake",
    name: "CNC Press Brake",
    summary: "Sheet metal bending equipment",
    categoryKey: "bending",
    categorySlug: "press-brakes",
    categoryName: "Press Brakes",
    image: "/brake.png",
    imageAlt: "Press brake",
    position: 0,
    aliases: [],
    models: [],
  },
];

describe("Smart Machine Finder matching", () => {
  it("uses OR inside one dimension", () => {
    const results = matchSmartFinderItems(items, DEFAULT_SMART_FINDER_DOCUMENT, {
      "machine-type": ["shearing-machines", "press-brakes"],
    });

    expect(results.map((result) => result.item.id)).toEqual(["shear-1", "brake-1"]);
  });

  it("uses AND across restrictive dimensions", () => {
    const results = matchSmartFinderItems(items, DEFAULT_SMART_FINDER_DOCUMENT, {
      "machine-type": ["shearing-machines"],
      "processing-method": ["bending"],
    });

    expect(results).toEqual([]);
  });

  it("keeps unknown material relations as unverified instead of claiming verification", () => {
    const results = matchSmartFinderItems(items, DEFAULT_SMART_FINDER_DOCUMENT, {
      material: ["stainless-steel"],
    });

    expect(results).toHaveLength(2);
    expect(results.every((result) => result.status === "UNVERIFIED")).toBe(true);
  });

  it("returns real products for the shearing process", () => {
    const results = matchSmartFinderItems(items, DEFAULT_SMART_FINDER_DOCUMENT, {
      "processing-method": ["shearing"],
    });

    expect(results.map((result) => result.item.id)).toEqual(["shear-1"]);
    expect(results[0]?.status).toBe("VERIFIED");
  });
});
