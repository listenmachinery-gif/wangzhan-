import { describe, expect, it } from "vitest";

import { searchMachineFinderItems } from "@/lib/machine-finder/search";
import type { MachineFinderItem, MachineFinderModel } from "@/lib/machine-finder/types";

const items: MachineFinderItem[] = [
  {
    id: "electric-shear",
    slug: "electric-shearing-machine",
    name: "Electric Shearing Machine",
    summary: "Motor-driven shearing equipment.",
    categoryKey: "shearing",
    categorySlug: "shearing-machines",
    categoryName: "Shearing Machines",
    image: "/shear.webp",
    imageAlt: "Electric shearing machine",
    position: 1,
    aliases: ["electric guillotine"],
    models: [{ ...({} as MachineFinderModel), id: "q11g", name: "Q11G-3 × 2000", sku: "Q11G-3X2000" }],
  },
  {
    id: "press-brake",
    slug: "cnc-press-brake",
    name: "CNC Press Brake",
    summary: "Precision bending.",
    categoryKey: "press-brakes",
    categorySlug: "press-brakes",
    categoryName: "Press Brakes",
    image: "/press.webp",
    imageAlt: "CNC press brake",
    position: 2,
    aliases: ["bending machine"],
    models: [],
  },
];

describe("searchMachineFinderItems", () => {
  it("shows every product in the active category when the query is empty", () => {
    expect(searchMachineFinderItems(items, { query: "", categoryKey: "shearing" }).map((item) => item.id)).toEqual(["electric-shear"]);
  });

  it("ranks an exact model above product and alias matches", () => {
    expect(searchMachineFinderItems(items, { query: "Q11G-3X2000", categoryKey: "" })[0]?.id).toBe("electric-shear");
  });

  it("matches managed aliases without inventing products", () => {
    expect(searchMachineFinderItems(items, { query: "bending machine", categoryKey: "" }).map((item) => item.id)).toEqual(["press-brake"]);
  });
});
