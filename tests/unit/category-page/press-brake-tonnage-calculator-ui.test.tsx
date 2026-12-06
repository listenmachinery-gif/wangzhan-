// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { PressBrakeBendingForceCalculator } from "@/components/category-page/PressBrakeBendingForceCalculator";
import { BENDING_TONNAGE_CALCULATOR_CONTENT } from "@/lib/category-page/bending-tonnage-calculator";

afterEach(cleanup);

describe("PressBrakeBendingForceCalculator", () => {
  it("renders the requested air-bending inputs, engineering diagram and exact default result", () => {
    const { container } = render(<PressBrakeBendingForceCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    expect(screen.getByRole("img", { name: "Air bending force diagram" }).getAttribute("src"))
      .toContain("press-brake-bending-force-diagram.webp");
    expect(screen.getByLabelText("Material")).toHaveValue("mild-steel");
    expect(screen.getByLabelText("Tensile Strength (MPa)")).toHaveValue(400);
    expect(screen.getByLabelText("Sheet Thickness S (mm)")).toHaveValue(2);
    expect(screen.getByLabelText("Bend Length L (mm)")).toHaveValue(1000);
    expect(screen.getByLabelText("V-Die Opening V (mm)")).toHaveValue(16);
    expect(screen.getByText("14.48 t")).toBeInTheDocument();
    expect(screen.getByText("142.00 kN")).toBeInTheDocument();
    expect(screen.getByText(BENDING_TONNAGE_CALCULATOR_CONTENT.calculator!.resultDisclaimer!)).toBeInTheDocument();
    expect(container).not.toHaveTextContent(/Bottoming|Coining|Copy Results|Print Results|Frequently Asked Questions/);
  });

  it("loads the selected material reference strength and keeps it editable", async () => {
    const user = userEvent.setup();
    render(<PressBrakeBendingForceCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    await user.selectOptions(screen.getByLabelText("Material"), "stainless-steel");
    expect(screen.getByLabelText("Tensile Strength (MPa)")).toHaveValue(600);
    await user.clear(screen.getByLabelText("Tensile Strength (MPa)"));
    await user.type(screen.getByLabelText("Tensile Strength (MPa)"), "645.5");
    expect(screen.getByLabelText("Tensile Strength (MPa)")).toHaveValue(645.5);
  });

  it("updates V = 8 × S until the user manually edits the die opening", async () => {
    const user = userEvent.setup();
    render(<PressBrakeBendingForceCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    const thickness = screen.getByLabelText("Sheet Thickness S (mm)");
    const die = screen.getByLabelText("V-Die Opening V (mm)");
    await user.clear(thickness);
    await user.type(thickness, "3");
    expect(die).toHaveValue(24);

    await user.clear(die);
    await user.type(die, "30");
    await user.clear(thickness);
    await user.type(thickness, "4");
    expect(die).toHaveValue(30);
  });

  it("recalculates the bending force immediately when an input changes", async () => {
    const user = userEvent.setup();
    render(<PressBrakeBendingForceCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    const length = screen.getByLabelText("Bend Length L (mm)");
    await user.clear(length);
    await user.type(length, "2000");
    expect(screen.queryByText("14.48 t")).not.toBeInTheDocument();
    expect(screen.getByText("28.96 t")).toBeInTheDocument();
    expect(screen.getByText("284.00 kN")).toBeInTheDocument();
  });

  it("blocks invalid values without showing NaN or Infinity", async () => {
    const user = userEvent.setup();
    render(<PressBrakeBendingForceCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    await user.clear(screen.getByLabelText("Sheet Thickness S (mm)"));
    await user.type(screen.getByLabelText("Sheet Thickness S (mm)"), "0");
    await user.click(screen.getByRole("button", { name: "Calculate Bending Force" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter a sheet thickness greater than 0 mm.");
    expect(screen.queryByText(/NaN|Infinity/)).not.toBeInTheDocument();
    expect(screen.getByText("Enter valid values to calculate bending force.")).toBeInTheDocument();
  });

  it("shows an unusual V/S warning without blocking calculation and resets every field", async () => {
    const user = userEvent.setup();
    render(<PressBrakeBendingForceCalculator content={BENDING_TONNAGE_CALCULATOR_CONTENT} />);

    const die = screen.getByLabelText("V-Die Opening V (mm)");
    await user.clear(die);
    await user.type(die, "8");
    await user.click(screen.getByRole("button", { name: "Calculate Bending Force" }));
    expect(screen.getByText(/outside the common 6–12 × S air-bending range/)).toBeInTheDocument();
    expect(screen.getByText("28.96 t")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Material"), "aluminum");
    await user.clear(screen.getByLabelText("Bend Length L (mm)"));
    await user.type(screen.getByLabelText("Bend Length L (mm)"), "1600");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByLabelText("Material")).toHaveValue("mild-steel");
    expect(screen.getByLabelText("Tensile Strength (MPa)")).toHaveValue(400);
    expect(screen.getByLabelText("Sheet Thickness S (mm)")).toHaveValue(2);
    expect(screen.getByLabelText("Bend Length L (mm)")).toHaveValue(1000);
    expect(screen.getByLabelText("V-Die Opening V (mm)")).toHaveValue(16);
    expect(screen.getByText("14.48 t")).toBeInTheDocument();
  });
});
