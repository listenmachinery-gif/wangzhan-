// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProductionSolutions } from "@/components/products/ProductionSolutions";
import { DEFAULT_PRODUCTION_SOLUTIONS_CONTENT } from "@/lib/production-solutions/config";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function activePanel() {
  return screen.getByRole("tabpanel");
}

describe("ProductionSolutions", () => {
  it("renders the approved English hierarchy, first solution, process markers, navigation, and CTA", () => {
    render(<ProductionSolutions content={DEFAULT_PRODUCTION_SOLUTIONS_CONTENT} />);

    expect(screen.getByRole("heading", { level: 2, name: "Complete Production Solutions" })).toBeInTheDocument();
    expect(screen.getByText("Integrated Automation. Seamless Production. Greater Efficiency.")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(6);
    expect(screen.getByRole("tab", { name: /01 Automated Shearing/ })).toHaveAttribute("aria-selected", "true");
    const solutionTitle = within(activePanel()).getByRole("heading", { level: 3, name: "Automated Shearing Line Solution" });
    expect(solutionTitle).toBeInTheDocument();
    expect(solutionTitle.parentElement).toHaveAttribute("data-placement", "bottom-left");
    expect(within(activePanel()).getByRole("img", { name: DEFAULT_PRODUCTION_SOLUTIONS_CONTENT.solutions[0].imageAlt })).toBeInTheDocument();
    expect(within(activePanel()).getAllByTestId("production-solution-annotation")).toHaveLength(6);
    expect(within(activePanel()).getAllByTestId("production-solution-mobile-step")).toHaveLength(6);
    expect(screen.getByRole("link", { name: "Talk to Our Engineers" })).toHaveAttribute("href", "/contact");
    expect(document.body.textContent).not.toMatch(/[\u3400-\u9fff]/u);
  });

  it("switches image, title, copy, and annotations together from tabs and arrow controls", async () => {
    const user = userEvent.setup();
    render(<ProductionSolutions content={DEFAULT_PRODUCTION_SOLUTIONS_CONTENT} />);

    await user.click(screen.getByRole("tab", { name: /03 Automated Laser Cutting/ }));
    expect(screen.getByRole("tab", { name: /03 Automated Laser Cutting/ })).toHaveAttribute("aria-selected", "true");
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Laser Cutting Solution" })).toBeInTheDocument();
    expect(within(activePanel()).getByText(/flexible manufacturing system integrating automatic storage/i)).toBeInTheDocument();
    expect(within(activePanel()).getAllByTestId("production-solution-annotation")).toHaveLength(9);
    expect(within(activePanel()).getAllByTestId("production-solution-annotation")[0]).toHaveAttribute("data-density", "high");
    expect(within(activePanel()).queryByText("FMS Control System")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next production solution" }));
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Plate Rolling & Welding Solution" })).toBeInTheDocument();
    expect(within(activePanel()).getAllByTestId("production-solution-annotation")[0]).toHaveAttribute("data-density", "compact");
    await user.click(screen.getByRole("button", { name: "Previous production solution" }));
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Laser Cutting Solution" })).toBeInTheDocument();
  });

  it("supports keyboard arrows with synchronized tab focus and horizontal pointer swipes", () => {
    render(<ProductionSolutions content={DEFAULT_PRODUCTION_SOLUTIONS_CONTENT} />);
    const section = screen.getByTestId("production-solutions");
    const firstTab = screen.getByRole("tab", { name: /01 Automated Shearing/ });

    firstTab.focus();
    fireEvent.keyDown(firstTab, { key: "ArrowRight" });
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Bending Solution" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /02 Automated Bending/ })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("tab", { name: /02 Automated Bending/ }), { key: "ArrowLeft" });
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Shearing Line Solution" })).toBeInTheDocument();
    expect(firstTab).toHaveFocus();

    fireEvent.pointerDown(section, { clientX: 500, pointerType: "touch" });
    fireEvent.pointerUp(section, { clientX: 320, pointerType: "touch" });
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Bending Solution" })).toBeInTheDocument();
  });

  it("filters draft and disabled slides and falls back to the first available solution", () => {
    const content = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    content.solutions[0].enabled = false;
    content.solutions[1].status = "draft";

    render(<ProductionSolutions content={content} />);

    expect(screen.getAllByRole("tab")).toHaveLength(4);
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Laser Cutting Solution" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /Automated Shearing/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /Automated Bending/ })).not.toBeInTheDocument();
  });

  it("advances on autoplay and pauses while hovered", () => {
    vi.useFakeTimers();
    const content = { ...DEFAULT_PRODUCTION_SOLUTIONS_CONTENT, autoplayEnabled: true };
    render(<ProductionSolutions content={content} />);
    const section = screen.getByTestId("production-solutions");

    act(() => vi.advanceTimersByTime(7_000));
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Bending Solution" })).toBeInTheDocument();
    fireEvent.mouseEnter(section);
    act(() => vi.advanceTimersByTime(14_000));
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Bending Solution" })).toBeInTheDocument();
    fireEvent.mouseLeave(section);
    act(() => vi.advanceTimersByTime(7_000));
    expect(within(activePanel()).getByRole("heading", { level: 3, name: "Automated Laser Cutting Solution" })).toBeInTheDocument();
  });

  it("applies configurable visual tokens and renders nothing without a published solution", () => {
    const content = structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
    const { unmount } = render(<ProductionSolutions content={content} />);
    const section = screen.getByTestId("production-solutions");
    expect(section).toHaveStyle({ backgroundColor: "#F3F5F7" });
    expect(section.style.getPropertyValue("--ps-max-width")).toBe("1680px");
    expect(section.style.getPropertyValue("--ps-title-size")).toBe("60px");
    expect(section.style.getPropertyValue("--ps-description-size")).toBe("21px");
    unmount();

    content.solutions = content.solutions.map((solution) => ({ ...solution, status: "draft" as const }));
    const drafts = render(<ProductionSolutions content={content} />);
    expect(drafts.container).toBeEmptyDOMElement();
    drafts.unmount();

    const disabled = render(<ProductionSolutions content={{ ...DEFAULT_PRODUCTION_SOLUTIONS_CONTENT, enabled: false }} />);
    expect(disabled.container).toBeEmptyDOMElement();
  });
});
