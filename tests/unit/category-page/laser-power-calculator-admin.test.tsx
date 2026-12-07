// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CategoryModuleEditor } from "@/components/admin/category-pages/CategoryModuleEditor";
import { DEFAULT_LASER_POWER_SELECTOR_CONTENT } from "@/lib/category-page/laser-power-calculator";

afterEach(cleanup);

describe("laser power calculator admin", () => {
  it("uses the existing category-page editor for reference data and process-record maintenance", () => {
    const onChange = vi.fn();
    render(<CategoryModuleEditor node={{
      id: "laser-selector",
      type: "CATEGORY_SHEARING_SELECTOR",
      placement: "REPLACE_LEGACY",
      content: DEFAULT_LASER_POWER_SELECTOR_CONTENT,
    }} onChange={onChange} />);

    expect(screen.getByText("激光功率参考表")).toBeInTheDocument();
    expect(screen.getByText("完整工艺记录（当前 0 条）")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "添加工艺记录" }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
      laserCalculator: expect.objectContaining({
        processRecords: expect.arrayContaining([expect.objectContaining({
          verificationStatus: "unverified",
        })]),
      }),
    }));
  });
});
