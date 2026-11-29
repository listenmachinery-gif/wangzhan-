// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { IntelligentMachineFinder } from "@/components/products/IntelligentMachineFinder";
import { defaultMachineFinderContent } from "@/lib/machine-finder/config";
import type { MachineFinderItem } from "@/lib/machine-finder/types";

const items: MachineFinderItem[] = [{
  id: "electric-shear",
  slug: "electric-shearing-machine",
  name: "Electric Shearing Machine",
  summary: "Motor-driven shearing equipment.",
  categoryKey: "shearing",
  categorySlug: "shearing-machines",
  categoryName: "Shearing Machines",
  image: "/machine.png",
  imageAlt: "Electric shearing machine",
  position: 1,
  aliases: ["electric guillotine"],
  selectionFields: [{ id: "thickness", key: "thickness", label: "Sheet Thickness", type: "NUMBER", unit: "mm", required: true, options: [], placeholder: "Enter thickness", position: 0 }],
  models: [{
    id: "q11g", productId: "electric-shear", productSlug: "electric-shearing-machine", productName: "Electric Shearing Machine", name: "Q11G-3 × 2000", sku: "Q11G-3X2000", priority: 1, active: true,
    envelopes: [{ id: "verified", status: "VERIFIED", context: {}, criteria: [{ fieldKey: "thickness", operator: "MAX", value: 3, unit: "mm" }] }],
  }],
}];

afterEach(cleanup);

describe("IntelligentMachineFinder", () => {
  it("shows the active category on the right and narrows it by machine name", () => {
    render(<IntelligentMachineFinder activeCategoryKey="shearing" intent="CATEGORY" items={items} content={defaultMachineFinderContent} />);
    expect(screen.getByTestId("machine-name-search-results")).toContainElement(screen.getByText("Electric Shearing Machine"));
    expect(screen.getByTestId("product-result-card-electric-shear")).toHaveAttribute("href", "/products/electric-shearing-machine");
    expect(screen.queryByRole("tablist", { name: /machine finder mode/i })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: /search machines by name/i }), { target: { value: "Electric Shearing Machine" } });
    fireEvent.click(screen.getByRole("button", { name: "Find Machine" }));
    expect(screen.getByTestId("machine-name-search-results")).toContainElement(screen.getByText("Electric Shearing Machine"));
    expect(screen.queryByText("Q11G-3 × 2000")).not.toBeInTheDocument();
    expect(screen.queryByText(/Select by Specifications/i)).not.toBeInTheDocument();
  });
});
