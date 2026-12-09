import { describe, expect, it } from "vitest";

import {
  DEFAULT_FEATURED_MACHINES_CONTENT,
  resolveFeaturedMachines,
  type FeaturedMachineProductSource,
} from "@/lib/featured-machines/config";

const products: FeaturedMachineProductSource[] = [
  {
    id: "press-id",
    slug: "electro-hydraulic-servo-cnc-press-brake",
    name: "Database Press Brake",
    summary: "Database bending summary",
    image: "/products/database-press.png",
    imageAlt: "Database press brake",
    published: true,
  },
  {
    id: "laser-id",
    slug: "single-table-fiber-laser-cutting-machine",
    name: "Database Laser",
    summary: "Database laser summary",
    image: "/products/database-laser.png",
    imageAlt: "Database laser",
    published: true,
  },
  {
    id: "rolling-id",
    slug: "hydraulic-four-roll-plate-rolling-machine",
    name: "Database Rolling Machine",
    summary: "Database rolling summary",
    image: "/products/database-rolling.png",
    imageAlt: "Database rolling machine",
    published: false,
  },
];

describe("resolveFeaturedMachines", () => {
  it("uses display overrides while retaining real published product routes", () => {
    const content = structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT);
    content.machines[0].productId = "press-id";
    content.machines[1].productId = "laser-id";

    const resolved = resolveFeaturedMachines(content, products);

    expect(resolved).toHaveLength(2);
    expect(resolved[0]).toMatchObject({
      productId: "press-id",
      name: "Electro-Hydraulic Servo CNC Press Brake",
      href: "/products/electro-hydraulic-servo-cnc-press-brake",
      image: "/_optimized/products/featured-machines/press-brake.webp",
    });
  });

  it("falls back to the Product name, summary, image, and ALT when overrides are empty", () => {
    const content = structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT);
    content.machines[0] = {
      ...content.machines[0],
      productId: "press-id",
      customName: "",
      customDescription: "",
      image: "",
      imageAlt: "",
    };

    const [resolved] = resolveFeaturedMachines(content, products);

    expect(resolved).toMatchObject({
      name: "Database Press Brake",
      description: "Database bending summary",
      image: "/products/database-press.png",
      imageAlt: "Database press brake",
    });
  });

  it("suppresses missing, unpublished, disabled, and destination-less products", () => {
    const content = structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT);
    content.machines[0].productId = "missing-id";
    content.machines[1].productId = "laser-id";
    content.machines[1].enabled = false;
    content.machines[2].productId = "rolling-id";

    expect(resolveFeaturedMachines(content, products)).toEqual([]);
  });

  it("accepts a safe site-relative custom destination", () => {
    const content = structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT);
    content.machines[0].productId = "press-id";
    content.machines[0].customHref = "/products/series/bending-machines";

    const [resolved] = resolveFeaturedMachines(content, products);

    expect(resolved.href).toBe("/products/series/bending-machines");
  });
});
