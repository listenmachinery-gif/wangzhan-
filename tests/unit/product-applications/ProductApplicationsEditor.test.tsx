// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/admin/pages/MediaAssetPicker", () => ({
  MediaAssetPicker: ({ label, onSelect }: { label: string; onSelect(media: { url: string; altText: string }): void }) => (
    <button type="button" onClick={() => onSelect({ url: "/api/media/application-selected", altText: "Selected application image" })}>
      {label}
    </button>
  ),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

import { ProductApplicationsEditor } from "@/components/admin/pages/ProductApplicationsEditor";
import { PageBuilder } from "@/components/admin/pages/PageBuilder";
import {
  DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
  ensureProductApplicationsNode,
  type ProductApplicationsContent,
} from "@/lib/product-applications/config";
import type { PageDocument } from "@/lib/page-builder/schema";

afterEach(cleanup);

function EditorHarness() {
  const [content, setContent] = useState<ProductApplicationsContent>(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);
  return <ProductApplicationsEditor content={content} onChange={setContent} />;
}

function cardIds() {
  return screen.getAllByTestId("application-editor-card").map((card) => card.getAttribute("data-card-id"));
}

describe("ProductApplicationsEditor", () => {
  it("edits English module copy, module state, appearance, and CTA", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    const title = screen.getByRole("textbox", { name: "Module title" });
    await user.clear(title);
    await user.type(title, "Applications engineered for production.");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Maximum content width" }), { target: { value: "1520" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Main title size" }), { target: { value: "58" } });
    await user.clear(screen.getByRole("textbox", { name: "CTA title" }));
    await user.type(screen.getByRole("textbox", { name: "CTA title" }), "Discuss your production requirement.");

    expect(title).toHaveValue("Applications engineered for production.");
    expect(screen.getByRole("spinbutton", { name: "Maximum content width" })).toHaveValue(1520);
    expect(screen.getByRole("spinbutton", { name: "Main title size" })).toHaveValue(58);
    expect(screen.getByRole("textbox", { name: "CTA title" })).toHaveValue("Discuss your production requirement.");
    await user.click(screen.getByRole("checkbox", { name: "Enable Applications module" }));
    expect(screen.getByRole("checkbox", { name: "Enable Applications module" })).not.toBeChecked();
  });

  it("edits card content, publication state, focal position, and media selection", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    await user.clear(screen.getByRole("textbox", { name: "Card 1 title" }));
    await user.type(screen.getByRole("textbox", { name: "Card 1 title" }), "Precision Components");
    await user.selectOptions(screen.getByRole("combobox", { name: "Card 1 status" }), "draft");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Card 1 horizontal focal point" }), { target: { value: "38" } });
    await user.click(screen.getByRole("button", { name: "Card 1 choose image from media library" }));

    expect(screen.getByRole("textbox", { name: "Card 1 title" })).toHaveValue("Precision Components");
    expect(screen.getByRole("combobox", { name: "Card 1 status" })).toHaveValue("draft");
    expect(screen.getByRole("spinbutton", { name: "Card 1 horizontal focal point" })).toHaveValue(38);
    expect(screen.getByRole("textbox", { name: "Card 1 image" })).toHaveValue("/api/media/application-selected");
    expect(screen.getByRole("textbox", { name: "Card 1 image ALT" })).toHaveValue("Selected application image");
  });

  it("adds, duplicates, reorders, and deletes cards while preserving unique stable IDs", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    expect(cardIds()).toHaveLength(6);
    await user.click(screen.getByRole("button", { name: "Add application card" }));
    expect(cardIds()).toHaveLength(7);
    await user.click(screen.getAllByRole("button", { name: /Duplicate application card/ })[0]);
    const afterDuplicate = cardIds();
    expect(afterDuplicate).toHaveLength(8);
    expect(new Set(afterDuplicate).size).toBe(8);
    await user.click(screen.getAllByRole("button", { name: /Move application card down/ })[0]);
    expect(cardIds()[0]).not.toBe(afterDuplicate[0]);
    await user.click(screen.getAllByRole("button", { name: /Delete application card/ })[0]);
    expect(cardIds()).toHaveLength(7);
  });

  it("restores defaults and opens the dedicated editor as the requested PageBuilder node", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);
    await user.clear(screen.getByRole("textbox", { name: "Module title" }));
    await user.type(screen.getByRole("textbox", { name: "Module title" }), "Temporary title");
    await user.click(screen.getByRole("button", { name: "Restore Applications defaults" }));
    expect(screen.getByRole("textbox", { name: "Module title" })).toHaveValue("From Sheet Metal to Real-World Applications.");
    cleanup();

    const base: PageDocument = {
      schemaVersion: 1,
      renderMode: "REPLACE_LEGACY",
      nodes: [{ id: "intro-heading", type: "HEADING", content: { text: "Intro", level: 2 } }],
    };
    const pageDocument = ensureProductApplicationsNode(base);
    render(
      <PageBuilder
        page={{ id: "products-page", name: "Products", slug: "products", status: "DRAFT", version: 1, document: pageDocument }}
        canPublish
        onPersist={vi.fn()}
        initialSelectedId="products-applications"
      />,
    );
    expect(document.querySelector("[data-product-applications-editor]")).toBeInTheDocument();
  });
});
