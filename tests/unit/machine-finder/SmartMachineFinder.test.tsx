// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SmartMachineFinder } from "@/components/products/SmartMachineFinder";
import { DEFAULT_SMART_FINDER_DOCUMENT } from "@/lib/machine-finder/smart-config";
import type { MachineFinderItem } from "@/lib/machine-finder/types";

vi.mock("next/image", () => ({ default: (props: Record<string, unknown>) => <span role="img" aria-label={String(props.alt ?? "machine image")} data-src={String(props.src ?? "")} /> }));

const items: MachineFinderItem[] = [{
  id: "electric-shear", slug: "electric-shearing-machine", name: "Electric Shearing Machine", summary: "Motor-driven shearing equipment.", categoryKey: "shearing", categorySlug: "shearing-machines", categoryName: "Shearing Machines", image: "/real-machine.png", imageAlt: "Electric shearing machine", position: 1, aliases: ["electric guillotine"], models: [],
}];

afterEach(cleanup);

describe("SmartMachineFinder", () => {
  it("renders eight dimensions, keeps selections, and links real product cards", () => {
    render(<SmartMachineFinder activeCategoryKey="shearing" intent="CATEGORY" items={items} document={DEFAULT_SMART_FINDER_DOCUMENT} />);

    expect(screen.getByRole("heading", { level: 2, name: "Find Your Ideal Machine." })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Machine selection dimensions" }).querySelectorAll("button")).toHaveLength(8);
    expect(screen.getAllByRole("button", { name: /Shearing Machines/ }).find((button) => button.hasAttribute("aria-pressed"))).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: /Material/ }));
    fireEvent.click(screen.getByRole("button", { name: /Stainless Steel/ }));
    expect(screen.getAllByText("Stainless Steel").length).toBeGreaterThan(1);
    const productLink = screen.getByRole("link", { name: /Electric Shearing Machine/ });
    expect(productLink).toHaveAttribute("href", "/products/electric-shearing-machine");
    expect(productLink.querySelector('[role="img"]')).toHaveAttribute("data-src", "/real-machine.png");
    expect(screen.getByText("Engineering review")).toBeInTheDocument();
  });

  it("lets a direct machine-name search override the currently selected category", () => {
    render(<SmartMachineFinder activeCategoryKey="bending" intent="SEARCH" items={items} document={DEFAULT_SMART_FINDER_DOCUMENT} />);

    fireEvent.change(screen.getByRole("textbox", { name: "Search machines and applications" }), { target: { value: "Electric Shearing Machine" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit search" }));

    expect(screen.getByRole("link", { name: /Electric Shearing Machine/ })).toHaveAttribute("href", "/products/electric-shearing-machine");
  });
});
