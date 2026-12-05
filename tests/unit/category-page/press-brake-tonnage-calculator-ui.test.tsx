// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PressBrakeTonnageCalculator } from "@/components/category-page/PressBrakeTonnageCalculator";
import { BENDING_TONNAGE_CALCULATOR_CONTENT } from "@/lib/category-page/bending-tonnage-calculator";

const content = BENDING_TONNAGE_CALCULATOR_CONTENT.calculator!;

beforeEach(() => {
  window.history.replaceState({}, "", "/products/series/bending-machines");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("PressBrakeTonnageCalculator", () => {
  it("renders the exact default calculation and engineering notes", () => {
    render(<PressBrakeTonnageCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    expect(screen.getByLabelText("Material")).toHaveValue("mild-steel");
    expect(screen.getByLabelText("Sheet Thickness")).toHaveValue(3);
    expect(screen.getByLabelText("Bend Length")).toHaveValue(1000);
    expect(screen.getByLabelText("V-Die Opening (V)")).toHaveValue(24);
    expect(screen.getByText("24.43 Metric Tons")).toBeInTheDocument();
    expect(screen.getByText("239.63 kN")).toBeInTheDocument();
    expect(screen.getByText("26.93 US Tons")).toBeInTheDocument();
    expect(screen.getByText("3.84 mm")).toBeInTheDocument();
    expect(screen.getByText("18.72 mm")).toBeInTheDocument();
    expect(screen.getByText("30.54 Metric Tons")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "How to Calculate Press Brake Tonnage" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Frequently Asked Questions" })).toBeInTheDocument();
    expect(screen.getByText(content.selectionDisclaimer)).toBeInTheDocument();
  });

  it("updates results live when thickness changes and stops on invalid input", async () => {
    const user = userEvent.setup();
    render(<PressBrakeTonnageCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    const thickness = screen.getByLabelText("Sheet Thickness");
    await user.clear(thickness);
    await user.type(thickness, "4");
    expect(screen.getByLabelText("V-Die Opening (V)")).toHaveValue(30);
    expect(screen.getByText("340.80 kN")).toBeInTheDocument();

    await user.clear(thickness);
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a sheet thickness");
    expect(screen.queryByText(/NaN|Infinity/)).not.toBeInTheDocument();
    expect(screen.getByText("Enter valid values to calculate bending force.")).toBeInTheDocument();
  });

  it("converts displayed inputs between metric and imperial without changing the result", async () => {
    const user = userEvent.setup();
    render(<PressBrakeTonnageCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    await user.click(screen.getByRole("button", { name: "Imperial" }));
    expect(screen.getByLabelText("Sheet Thickness")).toHaveValue(0.1181);
    expect(screen.getByLabelText("Bend Length")).toHaveValue(39.3701);
    expect(screen.getByLabelText("Tensile Strength (UTS)")).toHaveValue(65.267);
    expect(screen.getByText("26.93 US Tons")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Metric" }));
    expect(screen.getByLabelText("Sheet Thickness")).toHaveValue(3);
    expect(screen.getByLabelText("Bend Length")).toHaveValue(1000);
    expect(screen.getByText("239.63 kN")).toBeInTheDocument();
  });

  it("keeps a custom die opening through thickness and mode changes", async () => {
    const user = userEvent.setup();
    render(<PressBrakeTonnageCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    await user.click(screen.getByRole("button", { name: "Custom" }));
    const dieInput = screen.getByLabelText("V-Die Opening (V)");
    await user.clear(dieInput);
    await user.type(dieInput, "27");
    fireEvent.change(screen.getByLabelText("Sheet Thickness"), { target: { value: "4" } });
    await user.click(screen.getByRole("button", { name: "Minimum" }));
    expect(screen.getByLabelText("V-Die Opening (V)")).toHaveValue(24);
    await user.click(screen.getByRole("button", { name: "Custom" }));
    expect(screen.getByLabelText("V-Die Opening (V)")).toHaveValue(27);
  });

  it("resets every input to the engineering defaults", async () => {
    const user = userEvent.setup();
    render(<PressBrakeTonnageCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    await user.selectOptions(screen.getByLabelText("Material"), "stainless-steel-304");
    await user.click(screen.getByRole("button", { name: "Coining" }));
    await user.click(screen.getByRole("button", { name: "Imperial" }));
    await user.click(screen.getByRole("button", { name: "RESET" }));

    expect(screen.getByLabelText("Material")).toHaveValue("mild-steel");
    expect(screen.getByLabelText("Sheet Thickness")).toHaveValue(3);
    expect(screen.getByRole("button", { name: "Air Bending" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Metric" })).toHaveAttribute("aria-pressed", "true");
  });

  it("copies results and a restorable URL and supports printing", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    render(<PressBrakeTonnageCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    await user.click(screen.getByRole("button", { name: "Copy Results" }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Required Bending Force: 24.43 Metric Tons"));

    await user.click(screen.getByRole("button", { name: "Copy Link" }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringMatching(/pb_material=mild-steel.*pb_t=3/));

    await user.click(screen.getByRole("button", { name: "Print Results" }));
    expect(print).toHaveBeenCalledOnce();
  });
});
