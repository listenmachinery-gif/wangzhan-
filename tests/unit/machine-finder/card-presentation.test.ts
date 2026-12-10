import { describe, expect, it } from "vitest";

import { applyProductCardOverrideToMachineFinderItem } from "@/lib/machine-finder/card-presentation";
import type { MachineFinderItem } from "@/lib/machine-finder/types";

const item: MachineFinderItem = {
  id: "database-product-id",
  slug: "hydraulic-guillotine-shearing-machine",
  name: "Hydraulic Guillotine Shearing Machine",
  summary: "Original machine finder summary",
  categoryKey: "shearing",
  categorySlug: "shearing-machines",
  categoryName: "Shearing Machines",
  image: "/products/original.webp",
  imageAlt: "Original machine",
  position: 0,
  aliases: [],
  models: [],
};

describe("machine finder card presentation", () => {
  it("uses the Products page card image override for the search cards", () => {
    const resolved = applyProductCardOverrideToMachineFinderItem(item, [{
      productId: "database-product-id",
      title: "Custom Guillotine",
      summary: "Custom card summary",
      image: "/api/media/custom-card-image",
      imageAlt: "Custom machine image",
    }]);

    expect(resolved).toMatchObject({
      id: "database-product-id",
      slug: "hydraulic-guillotine-shearing-machine",
      name: "Custom Guillotine",
      summary: "Custom card summary",
      image: "/api/media/custom-card-image",
      imageAlt: "Custom machine image",
    });
  });

  it("preserves the machine finder card when no page override exists", () => {
    expect(applyProductCardOverrideToMachineFinderItem(item, [])).toBe(item);
  });
});
