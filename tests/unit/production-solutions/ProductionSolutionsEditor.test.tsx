// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/admin/pages/MediaAssetPicker", () => ({
  MediaAssetPicker: ({ label, onSelect }: { label: string; onSelect(media: { url: string; altText: string }): void }) => (
    <button type="button" onClick={() => onSelect({ url: "/api/media/production-line-selected", altText: "Selected automated production line" })}>
      {label}
    </button>
  ),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

import { ProductionSolutionsEditor } from "@/components/admin/pages/ProductionSolutionsEditor";
import { PageBuilder } from "@/components/admin/pages/PageBuilder";
import {
  DEFAULT_PRODUCTION_SOLUTIONS_CONTENT,
  ensureProductionSolutionsNode,
  type ProductionSolutionsContent,
} from "@/lib/production-solutions/config";
import type { PageDocument } from "@/lib/page-builder/schema";

afterEach(cleanup);

function EditorHarness() {
  const [content, setContent] = useState<ProductionSolutionsContent>(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT);
  return <ProductionSolutionsEditor content={content} onChange={setContent} />;
}

function solutionIds() {
  return screen.getAllByTestId("production-solution-editor-card").map((card) => card.getAttribute("data-solution-id"));
}

describe("ProductionSolutionsEditor", () => {
  it("edits global copy, module state, autoplay, and the shared typography scale", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    const title = screen.getByRole("textbox", { name: "Module title" });
    await user.clear(title);
    await user.type(title, "Integrated Production Systems");
    await user.clear(screen.getByRole("textbox", { name: "Module subtitle" }));
    await user.type(screen.getByRole("textbox", { name: "Module subtitle" }), "Built to work as one.");
    await user.click(screen.getByRole("checkbox", { name: "Enable autoplay" }));
    fireEvent.change(screen.getByRole("spinbutton", { name: "Autoplay interval" }), { target: { value: "9000" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Main title size" }), { target: { value: "58" } });

    expect(title).toHaveValue("Integrated Production Systems");
    expect(screen.getByRole("textbox", { name: "Module subtitle" })).toHaveValue("Built to work as one.");
    expect(screen.getByRole("checkbox", { name: "Enable autoplay" })).toBeChecked();
    expect(screen.getByRole("spinbutton", { name: "Autoplay interval" })).toHaveValue(9000);
    expect(screen.getByRole("spinbutton", { name: "Main title size" })).toHaveValue(58);
    await user.click(screen.getByRole("checkbox", { name: "Enable Production Solutions module" }));
    expect(screen.getByRole("checkbox", { name: "Enable Production Solutions module" })).not.toBeChecked();
  });

  it("edits bilingual solution content, publication state, ALT, and media selection", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    await user.clear(screen.getByRole("textbox", { name: "Solution 1 English title" }));
    await user.type(screen.getByRole("textbox", { name: "Solution 1 English title" }), "Automated Precision Shearing");
    await user.clear(screen.getByRole("textbox", { name: "Solution 1 Chinese title" }));
    await user.type(screen.getByRole("textbox", { name: "Solution 1 Chinese title" }), "自动精密剪切");
    await user.selectOptions(screen.getByRole("combobox", { name: "Solution 1 status" }), "draft");
    await user.click(screen.getByRole("button", { name: "Solution 1 choose image from media library" }));

    expect(screen.getByRole("textbox", { name: "Solution 1 English title" })).toHaveValue("Automated Precision Shearing");
    expect(screen.getByRole("textbox", { name: "Solution 1 Chinese title" })).toHaveValue("自动精密剪切");
    expect(screen.getByRole("combobox", { name: "Solution 1 status" })).toHaveValue("draft");
    expect(screen.getByRole("textbox", { name: "Solution 1 image" })).toHaveValue("/api/media/production-line-selected");
    expect(screen.getByRole("textbox", { name: "Solution 1 image ALT" })).toHaveValue("Selected automated production line");
  });

  it("edits annotations, adds and reorders markers, and updates relative coordinates", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    await user.clear(screen.getByRole("textbox", { name: "Annotation 1 English label" }));
    await user.type(screen.getByRole("textbox", { name: "Annotation 1 English label" }), "Coil Uncoiler");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Annotation 1 label X" }), { target: { value: "14" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Annotation 1 target Y" }), { target: { value: "61" } });
    await user.click(screen.getByRole("button", { name: "Add process annotation" }));

    expect(screen.getAllByTestId("production-solution-annotation-editor")).toHaveLength(7);
    expect(screen.getByRole("textbox", { name: "Annotation 1 English label" })).toHaveValue("Coil Uncoiler");
    expect(screen.getByRole("spinbutton", { name: "Annotation 1 label X" })).toHaveValue(14);
    expect(screen.getByRole("spinbutton", { name: "Annotation 1 target Y" })).toHaveValue(61);

    const before = screen.getAllByTestId("production-solution-annotation-editor").map((item) => item.getAttribute("data-annotation-id"));
    await user.click(screen.getAllByRole("button", { name: /Move annotation down/ })[0]);
    const after = screen.getAllByTestId("production-solution-annotation-editor").map((item) => item.getAttribute("data-annotation-id"));
    expect(after[0]).not.toBe(before[0]);
    await user.click(screen.getAllByRole("button", { name: /Delete annotation/ }).at(-1)!);
    expect(screen.getAllByTestId("production-solution-annotation-editor")).toHaveLength(6);
  });

  it("drags a label and equipment target on the visual percentage canvas", () => {
    render(<EditorHarness />);
    const canvas = screen.getByTestId("annotation-editor-canvas");
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 1000,
      bottom: 400,
      width: 1000,
      height: 400,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(screen.getByRole("button", { name: "Drag annotation 1 label" }), { pointerId: 1, clientX: 75, clientY: 84 });
    fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 420, clientY: 120 });
    fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 420, clientY: 120 });
    expect(screen.getByRole("spinbutton", { name: "Annotation 1 label X" })).toHaveValue(42);
    expect(screen.getByRole("spinbutton", { name: "Annotation 1 label Y" })).toHaveValue(30);

    fireEvent.pointerDown(screen.getByRole("button", { name: "Drag annotation 1 target" }), { pointerId: 2, clientX: 75, clientY: 172 });
    fireEvent.pointerMove(canvas, { pointerId: 2, clientX: 640, clientY: 240 });
    fireEvent.pointerUp(canvas, { pointerId: 2, clientX: 640, clientY: 240 });
    expect(screen.getByRole("spinbutton", { name: "Annotation 1 target X" })).toHaveValue(64);
    expect(screen.getByRole("spinbutton", { name: "Annotation 1 target Y" })).toHaveValue(60);
  });

  it("adds, duplicates, reorders, and deletes solutions while preserving unique stable IDs", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    expect(solutionIds()).toHaveLength(6);
    await user.click(screen.getByRole("button", { name: "Add production solution" }));
    expect(solutionIds()).toHaveLength(7);
    await user.click(screen.getAllByRole("button", { name: /Duplicate production solution/ })[0]);
    const duplicated = solutionIds();
    expect(duplicated).toHaveLength(8);
    expect(new Set(duplicated).size).toBe(8);
    await user.click(screen.getAllByRole("button", { name: /Move production solution down/ })[0]);
    expect(solutionIds()[0]).not.toBe(duplicated[0]);
    await user.click(screen.getAllByRole("button", { name: /Delete production solution/ }).at(-1)!);
    expect(solutionIds()).toHaveLength(7);
  });

  it("restores the approved defaults", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);
    await user.clear(screen.getByRole("textbox", { name: "Module title" }));
    await user.type(screen.getByRole("textbox", { name: "Module title" }), "Temporary title");
    await user.click(screen.getByRole("button", { name: "Restore Production Solutions defaults" }));
    expect(screen.getByRole("textbox", { name: "Module title" })).toHaveValue("Complete Production Solutions");
    expect(solutionIds()).toHaveLength(6);
  });

  it("opens the dedicated editor as the requested PageBuilder node", () => {
    const base: PageDocument = {
      schemaVersion: 1,
      renderMode: "REPLACE_LEGACY",
      nodes: [{ id: "intro-heading", type: "HEADING", content: { text: "Intro", level: 2 } }],
    };
    render(
      <PageBuilder
        page={{ id: "products-page", name: "Products", slug: "products", status: "DRAFT", version: 1, document: ensureProductionSolutionsNode(base) }}
        canPublish
        onPersist={vi.fn()}
        initialSelectedId="products-production-solutions"
      />,
    );

    expect(document.querySelector("[data-production-solutions-editor]")).toBeInTheDocument();
  });
});
