// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ShearingMachineSelector } from "@/components/category-page/ShearingMachineSelector";
import { DEFAULT_SHEARING_SELECTOR_CONTENT } from "@/lib/category-page/shearing-selector";

afterEach(cleanup);

describe("ShearingMachineSelector static selection guidance", () => {
  it("renders crawlable selection factors and an honest dataset limitation", () => {
    render(<ShearingMachineSelector content={DEFAULT_SHEARING_SELECTOR_CONTENT} />);

    const guide = screen.getByRole("complementary", {
      name: "Preliminary shearing machine selection guide",
    });

    expect(within(guide).getByRole("heading", {
      name: "Preliminary Shearing Machine Selection Guide",
    })).toBeInTheDocument();
    expect(within(guide).getByText("Material grade and tensile strength")).toBeInTheDocument();
    expect(within(guide).getByText("Maximum sheet thickness")).toBeInTheDocument();
    expect(within(guide).getByText("Required cutting length")).toBeInTheDocument();
    expect(within(guide).getByText("Production volume and drive type")).toBeInTheDocument();
    expect(within(guide).getByText("Positioning accuracy and control requirements")).toBeInTheDocument();
    expect(within(guide).getByText(/outside the maintained selector dataset/i)).toBeInTheDocument();
  });
});
