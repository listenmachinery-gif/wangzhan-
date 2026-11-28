// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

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
  it("shows every product in the active category and searches exact products", () => {
    const onProductRequest = vi.fn();
    render(<IntelligentMachineFinder activeCategoryKey="shearing" intent="CATEGORY" requestedProductId="" items={items} content={defaultMachineFinderContent} onProductRequest={onProductRequest} />);
    expect(screen.getByText("Electric Shearing Machine")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: /search machines/i }), { target: { value: "Electric Shearing Machine" } });
    fireEvent.click(screen.getByRole("button", { name: "Find Machine" }));
    expect(onProductRequest).toHaveBeenCalledWith(expect.objectContaining({ id: "electric-shear" }));
    expect(screen.getByText("Configure Your Machine")).toBeInTheDocument();
  });

  it("renders one verified model and its explicit model line after matching", () => {
    render(<IntelligentMachineFinder activeCategoryKey="shearing" intent="SPECIFICATIONS" requestedProductId="electric-shear" items={items} content={defaultMachineFinderContent} onProductRequest={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/Sheet Thickness/), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: /Find Matching Models/ }));
    expect(screen.getByText(/Recommended model:/)).toHaveTextContent("Q11G-3 × 2000");
    expect(screen.getByText("Matching Models (1)")).toBeInTheDocument();
  });
});
