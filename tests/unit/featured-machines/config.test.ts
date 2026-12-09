import { describe, expect, it } from "vitest";

import {
  DEFAULT_FEATURED_MACHINES_CONTENT,
  featuredMachinesContentSchema,
  normalizeFeaturedMachinesContent,
} from "@/lib/featured-machines/config";

describe("featuredMachinesContentSchema", () => {
  it("provides the approved reference defaults with exactly three machine slots", () => {
    const parsed = featuredMachinesContentSchema.parse(DEFAULT_FEATURED_MACHINES_CONTENT);

    expect(parsed.enabled).toBe(true);
    expect(parsed.eyebrow).toBe("FEATURED MACHINES");
    expect(parsed.title).toBe("Built for Performance.");
    expect(parsed.appearance.maxWidth).toBe(1600);
    expect(parsed.appearance.primaryColumnPercent).toBe(56);
    expect(parsed.appearance.primaryCardHeight).toBe(640);
    expect(parsed.appearance.secondaryCardHeight).toBe(308);
    expect(parsed.appearance.subtitleColor).toBe("#707780");
    expect(parsed.appearance.subtitleWeight).toBe(400);
    expect(parsed.appearance.productTitleColor).toBe("#20242A");
    expect(parsed.appearance.productTitleWeight).toBe(700);
    expect(parsed.appearance.descriptionColor).toBe("#707780");
    expect(parsed.appearance.descriptionWeight).toBe(400);
    expect(parsed.backgroundImage).toBe("/_optimized/products/featured-machines/backgrounds/industrial-section-background.webp");
    expect(parsed.machines.every((machine) => machine.cardBackground === "/_optimized/products/featured-machines/backgrounds/machinery-card-studio-background.webp")).toBe(true);
    expect(parsed.machines).toHaveLength(3);
    expect(parsed.machines.map((machine) => machine.number)).toEqual(["01", "02", "03"]);
    expect(parsed.machines.filter((machine) => machine.placement === "primary")).toHaveLength(1);
  });

  it("rejects a fourth machine so the approved Bento layout cannot break", () => {
    const extra = structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT.machines[2]);
    extra.id = "machine-04";
    extra.number = "04";

    const parsed = featuredMachinesContentSchema.safeParse({
      ...DEFAULT_FEATURED_MACHINES_CONTENT,
      machines: [...DEFAULT_FEATURED_MACHINES_CONTENT.machines, extra],
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects unsafe media URLs, links, and out-of-range layout values", () => {
    const unsafe = structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT);
    unsafe.backgroundImage = "https://competitor.example/showroom.jpg";
    unsafe.topLinkHref = "javascript:alert(1)";
    unsafe.appearance.primaryColumnPercent = 90;
    unsafe.machines[0].desktopScale = 3;

    expect(featuredMachinesContentSchema.safeParse(unsafe).success).toBe(false);
  });

  it("keeps the two secondary machine defaults inside their right-side safe area", () => {
    const secondaryMachines = DEFAULT_FEATURED_MACHINES_CONTENT.machines.filter(
      (machine) => machine.placement === "secondary",
    );

    expect(secondaryMachines).toHaveLength(2);
    expect(secondaryMachines.every((machine) => machine.desktopScale <= 0.94)).toBe(true);
    expect(secondaryMachines.every((machine) => machine.desktopX <= 0)).toBe(true);
    expect(secondaryMachines.every((machine) => machine.desktopY >= 24)).toBe(true);
  });

  it("normalizes order and guarantees one flagship machine", () => {
    const input = structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT);
    input.machines = [
      { ...input.machines[2], order: 8, placement: "primary" },
      { ...input.machines[0], order: 4, placement: "primary" },
      { ...input.machines[1], order: 1, placement: "secondary" },
    ];

    const normalized = normalizeFeaturedMachinesContent(input);

    expect(normalized.machines.map((machine) => machine.order)).toEqual([0, 1, 2]);
    expect(normalized.machines.map((machine) => machine.id)).toEqual([
      "featured-fiber-laser",
      "featured-press-brake",
      "featured-four-roll",
    ]);
    expect(normalized.machines.map((machine) => machine.placement)).toEqual([
      "primary",
      "secondary",
      "secondary",
    ]);
  });
});
