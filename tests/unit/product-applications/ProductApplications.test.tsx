// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProductApplications } from "@/components/products/ProductApplications";
import { DEFAULT_PRODUCT_APPLICATIONS_CONTENT } from "@/lib/product-applications/config";

afterEach(cleanup);

describe("ProductApplications", () => {
  it("renders the approved English hierarchy and six whole-card application links", () => {
    render(<ProductApplications content={DEFAULT_PRODUCT_APPLICATIONS_CONTENT} />);

    expect(screen.getByRole("heading", { level: 2, name: "From Sheet Metal to Real-World Applications." })).toBeInTheDocument();
    expect(screen.getByText("06 APPLICATION AREAS")).toBeInTheDocument();
    const cards = screen.getAllByTestId("application-card");
    expect(cards).toHaveLength(6);
    expect(cards.every((card) => within(card).getByRole("heading", { level: 3 }))).toBe(true);
    expect(cards.map((card) => card.getAttribute("href"))).toEqual([
      "/products/series/laser-cutting-machines",
      "/products/series/laser-cutting-machines",
      "/products/series/plate-rolling-machines",
      "/products/series/rectangular-duct-production",
      "/products/series/press-machines",
      "/products/series/shredders",
    ]);
    expect(screen.getByRole("img", { name: DEFAULT_PRODUCT_APPLICATIONS_CONTENT.cards[0].imageAlt })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Talk to our application engineers/i })).toHaveAttribute("href", "/contact");
    expect(document.body.textContent).not.toMatch(/[\u3400-\u9fff]/u);
  });

  it("filters disabled and draft cards before rendering", () => {
    const content = structuredClone(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);
    content.cards[0].enabled = false;
    content.cards[1].status = "draft";

    render(<ProductApplications content={content} />);

    expect(screen.getAllByTestId("application-card")).toHaveLength(4);
    expect(screen.queryByRole("heading", { level: 3, name: "Metal Components" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 3, name: "Enclosures & Cabinets" })).not.toBeInTheDocument();
  });

  it("applies configurable appearance and image focal tokens", () => {
    const content = structuredClone(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);
    content.cards[0].focalX = 34;
    content.cards[0].focalY = 62;
    content.cards[0].imageScale = 1.08;

    render(<ProductApplications content={content} />);

    const section = screen.getByTestId("product-applications");
    const firstCard = screen.getAllByTestId("application-card")[0];
    expect(section).toHaveStyle({ backgroundColor: "#171B1F" });
    expect(section.style.getPropertyValue("--pa-max-width")).toBe("1600px");
    expect(section.style.getPropertyValue("--pa-columns")).toBe("3");
    expect(section.style.getPropertyValue("--pa-title-size")).toBe("60px");
    expect(firstCard.style.getPropertyValue("--card-focal-x")).toBe("34%");
    expect(firstCard.style.getPropertyValue("--card-focal-y")).toBe("62%");
    expect(firstCard.style.getPropertyValue("--card-image-scale")).toBe("1.08");
  });

  it("renders nothing when disabled or when no published cards remain", () => {
    const disabled = { ...DEFAULT_PRODUCT_APPLICATIONS_CONTENT, enabled: false };
    const drafts = structuredClone(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);
    drafts.cards = drafts.cards.map((card) => ({ ...card, status: "draft" as const }));

    const disabledResult = render(<ProductApplications content={disabled} />);
    expect(disabledResult.container).toBeEmptyDOMElement();
    disabledResult.unmount();
    const draftResult = render(<ProductApplications content={drafts} />);
    expect(draftResult.container).toBeEmptyDOMElement();
  });
});
