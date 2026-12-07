// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { FiberLaserPowerCalculator } from "@/components/category-page/FiberLaserPowerCalculator";
import { DEFAULT_LASER_POWER_SELECTOR_CONTENT } from "@/lib/category-page/laser-power-calculator";

afterEach(cleanup);

describe("FiberLaserPowerCalculator", () => {
  it("calculates the reference power and explicitly withholds unsupported process fields", async () => {
    const user = userEvent.setup();
    render(<FiberLaserPowerCalculator content={DEFAULT_LASER_POWER_SELECTOR_CONTENT} />);

    expect(screen.getByLabelText("01 / Cutting Material")).toHaveValue("mild-steel");
    expect(screen.getByLabelText("02 / Material Thickness (mm)")).toHaveValue(6);
    expect(screen.getByLabelText("03 / Assist Gas")).toHaveValue("oxygen");
    expect(screen.getByLabelText("04 / Performance Priority")).toHaveValue("balanced");

    await user.click(screen.getByRole("button", { name: "CALCULATE LASER POWER" }));

    expect(screen.getByText("3 kW")).toBeInTheDocument();
    expect(screen.getAllByText("Data unavailable")).toHaveLength(5);
    expect(screen.getByText(/Reference power only/)).toBeInTheDocument();
  });

  it("clears a stale result when inputs change and reset restores all defaults", async () => {
    const user = userEvent.setup();
    render(<FiberLaserPowerCalculator content={DEFAULT_LASER_POWER_SELECTOR_CONTENT} />);

    const thickness = screen.getByLabelText("02 / Material Thickness (mm)");
    await user.click(screen.getByRole("button", { name: "CALCULATE LASER POWER" }));
    expect(screen.getByText("3 kW")).toBeInTheDocument();

    await user.clear(thickness);
    await user.type(thickness, "10");
    expect(screen.queryByText("3 kW")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "CALCULATE LASER POWER" }));
    expect(screen.getByText("6 kW")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("01 / Cutting Material"), "aluminum");
    expect(screen.getByLabelText("03 / Assist Gas")).toHaveValue("nitrogen");
    await user.click(screen.getByRole("button", { name: "RESET" }));
    expect(screen.getByLabelText("01 / Cutting Material")).toHaveValue("mild-steel");
    expect(screen.getByLabelText("02 / Material Thickness (mm)")).toHaveValue(6);
    expect(screen.getByLabelText("03 / Assist Gas")).toHaveValue("oxygen");
    expect(screen.getByLabelText("04 / Performance Priority")).toHaveValue("balanced");
    expect(screen.queryByText("6 kW")).not.toBeInTheDocument();
  });

  it("shows validation without calculating for an invalid thickness", async () => {
    const user = userEvent.setup();
    render(<FiberLaserPowerCalculator content={DEFAULT_LASER_POWER_SELECTOR_CONTENT} />);
    const thickness = screen.getByLabelText("02 / Material Thickness (mm)");
    await user.clear(thickness);
    await user.type(thickness, "0");
    await user.click(screen.getByRole("button", { name: "CALCULATE LASER POWER" }));
    expect(screen.getByRole("alert")).toHaveTextContent("greater than 0");
    expect(screen.queryByText(/kW$/)).not.toBeInTheDocument();
  });
});
