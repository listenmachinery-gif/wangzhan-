// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { HomeHeroSection, type HomeHeroContent } from "@/components/site/home/HomeHeroSection";

const content: HomeHeroContent = {
  eyebrow: "HIGH-PRECISION HYDRAULIC PRESS BRAKES",
  title: "Precision in Every Bend.",
  description: "Engineered for exceptional accuracy, stability, and repeatability.",
  primaryLabel: "Explore Our Press Brakes →",
  primaryHref: "/products/series/bending-machines",
  image: "/_optimized/images/products/press-brake.webp",
  alt: "ZYRON high-precision hydraulic press brake",
};

describe("HomeHeroSection", () => {
  afterEach(cleanup);

  it("uses a 4:3 canvas and keeps the complete equipment image visible", () => {
    const { container } = render(<HomeHeroSection content={content} />);
    const stage = container.querySelector("[data-home-hero-stage]");
    const image = screen.getByAltText(content.alt);

    expect(stage).toHaveClass("aspect-[4/3]");
    expect(image).toHaveClass("object-contain");
    expect(image).not.toHaveClass("object-cover");
  });

  it("places the title content above the equipment and the action below it", () => {
    const { container } = render(<HomeHeroSection content={content} />);
    const titleZone = container.querySelector("[data-home-hero-title-zone]");
    const mediaZone = container.querySelector("[data-home-hero-media-zone]");
    const actionZone = container.querySelector("[data-home-hero-action-zone]");

    expect(titleZone).toContainElement(screen.getByRole("heading", { level: 1, name: content.title }));
    expect(mediaZone).toContainElement(screen.getByAltText(content.alt));
    expect(actionZone).toContainElement(screen.getByRole("link", { name: content.primaryLabel }));
    expect(titleZone!.compareDocumentPosition(mediaZone as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(mediaZone!.compareDocumentPosition(actionZone as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("does not render a black or gradient mask over the equipment", () => {
    const { container } = render(<HomeHeroSection content={content} />);
    expect(container.querySelector("[data-home-hero-overlay]")).not.toBeInTheDocument();
    expect(container.querySelector("[class*='linear-gradient']")).not.toBeInTheDocument();
  });

  it("migrates the previously published default hero image without overriding later CMS choices", () => {
    const { rerender } = render(
      <HomeHeroSection content={{ ...content, image: "/_optimized/images/products/press-brake.webp" }} />,
    );
    const renderedSource = () => new URL(
      screen.getByAltText(content.alt).getAttribute("src") ?? "",
      "http://localhost",
    ).searchParams.get("url");
    expect(renderedSource()).toBe("/_optimized/images/home/zyron-cnc-press-brake-robotic-bending-system.webp");

    rerender(<HomeHeroSection content={{ ...content, image: "/api/media/cmx7ca0bi000008jtp644v4mn" }} />);
    expect(renderedSource()).toBe("/_optimized/images/home/zyron-cnc-press-brake-robotic-bending-system.webp");

    rerender(<HomeHeroSection content={{ ...content, image: "/api/media/custom-homepage-image" }} />);
    expect(renderedSource()).toBe("/api/media/custom-homepage-image");
  });
});
