// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FeaturedMachines } from "@/components/products/FeaturedMachines";
import {
  DEFAULT_FEATURED_MACHINES_CONTENT,
  type FeaturedMachineProductSource,
} from "@/lib/featured-machines/config";

const products: FeaturedMachineProductSource[] = [
  {
    id: "press-id",
    slug: "electro-hydraulic-servo-cnc-press-brake",
    name: "Press Brake",
    summary: "Press brake summary",
    image: "/products/press.png",
    published: true,
  },
  {
    id: "laser-id",
    slug: "single-table-fiber-laser-cutting-machine",
    name: "Laser",
    summary: "Laser summary",
    image: "/products/laser.png",
    published: true,
  },
  {
    id: "rolling-id",
    slug: "hydraulic-four-roll-plate-rolling-machine",
    name: "Rolling",
    summary: "Rolling summary",
    image: "/products/rolling.png",
    published: true,
  },
];

afterEach(cleanup);

describe("FeaturedMachines", () => {
  it("renders semantic section copy and three whole-card product links", () => {
    render(<FeaturedMachines content={DEFAULT_FEATURED_MACHINES_CONTENT} products={products} />);

    expect(screen.getByRole("heading", { level: 2, name: "Built for Performance." })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    const cards = screen.getAllByTestId("featured-machine-card");
    expect(cards).toHaveLength(3);
    expect(cards.map((card) => card.getAttribute("href"))).toEqual([
      "/products/electro-hydraulic-servo-cnc-press-brake",
      "/products/single-table-fiber-laser-cutting-machine",
      "/products/hydraulic-four-roll-plate-rolling-machine",
    ]);
    expect(screen.getByRole("img", { name: DEFAULT_FEATURED_MACHINES_CONTENT.machines[0].imageAlt })).toBeInTheDocument();
  });

  it("applies the configurable layout tokens and flagship placement", () => {
    render(<FeaturedMachines content={DEFAULT_FEATURED_MACHINES_CONTENT} products={products} />);

    const section = screen.getByTestId("featured-machines");
    expect(section).toHaveStyle({ backgroundColor: "#F5F6F7" });
    expect(section.style.getPropertyValue("--fm-max-width")).toBe("1600px");
    expect(section.style.getPropertyValue("--fm-primary-ratio")).toBe("56fr");
    expect(section.style.getPropertyValue("--fm-secondary-ratio")).toBe("44fr");
    expect(section.style.getPropertyValue("--fm-description-color")).toBe("#707780");
    expect(section).toHaveAttribute("data-button-style", "link");
    expect(section).toHaveAttribute("data-has-background-image", "true");
    expect(screen.getAllByTestId("featured-machine-card").map((card) => card.dataset.placement)).toEqual([
      "primary",
      "secondary",
      "secondary",
    ]);
  });

  it("uses a configured mobile image without replacing the desktop source", () => {
    const content = structuredClone(DEFAULT_FEATURED_MACHINES_CONTENT);
    content.machines[0].mobileImage = "/products/featured-machines/press-brake-mobile.webp";

    const { container } = render(<FeaturedMachines content={content} products={products} />);

    const picture = container.querySelector("picture");
    expect(picture?.querySelector("source")?.getAttribute("srcset")).toBe("/products/featured-machines/press-brake-mobile.webp");
    expect(picture?.querySelector("img")?.getAttribute("src")).toContain("press-brake.webp");
  });

  it("renders nothing when the module is disabled", () => {
    const content = { ...DEFAULT_FEATURED_MACHINES_CONTENT, enabled: false };

    const { container } = render(<FeaturedMachines content={content} products={products} />);

    expect(container).toBeEmptyDOMElement();
  });
});
