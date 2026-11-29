// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/admin/pages/MediaAssetPicker", () => ({
  MediaAssetPicker: ({ label, onSelect }: { label: string; onSelect(media: { url: string; altText: string }): void }) => (
    <button type="button" onClick={() => onSelect({ url: "/api/media/featured-selected", altText: "Selected ZYRON machine" })}>
      {label}
    </button>
  ),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

import { FeaturedMachinesEditor } from "@/components/admin/pages/FeaturedMachinesEditor";
import { PageBuilder } from "@/components/admin/pages/PageBuilder";
import {
  DEFAULT_FEATURED_MACHINES_CONTENT,
  ensureFeaturedMachinesNode,
  type FeaturedMachinesContent,
} from "@/lib/featured-machines/config";
import type { ProductExplorerProductOption } from "@/components/admin/pages/ProductExplorerEditor";
import type { PageDocument } from "@/lib/page-builder/schema";

afterEach(cleanup);

const productOptions: ProductExplorerProductOption[] = [
  {
    id: "press-id",
    categoryId: "bending",
    name: "Database Servo Press Brake",
    slug: "electro-hydraulic-servo-cnc-press-brake",
    summary: "Database bending summary",
    image: "/products/database-press.webp",
    imageAlt: "Database press brake",
  },
  {
    id: "laser-id",
    categoryId: "laser",
    name: "Database Fiber Laser",
    slug: "single-table-fiber-laser-cutting-machine",
    summary: "Database laser summary",
    image: "/products/database-laser.webp",
    imageAlt: "Database fiber laser",
  },
];

function EditorHarness() {
  const [content, setContent] = useState<FeaturedMachinesContent>(DEFAULT_FEATURED_MACHINES_CONTENT);
  return <FeaturedMachinesEditor content={content} productOptions={productOptions} onChange={setContent} />;
}

function machineIds() {
  return screen.getAllByTestId("featured-machine-editor-card").map((card) => card.getAttribute("data-machine-id"));
}

describe("FeaturedMachinesEditor", () => {
  it("edits general copy, module state, appearance values, and bounded typography controls", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    const title = screen.getByRole("textbox", { name: "模块主标题" });
    await user.clear(title);
    await user.type(title, "Performance by ZYRON");
    expect(title).toHaveValue("Performance by ZYRON");

    fireEvent.change(screen.getByRole("spinbutton", { name: "最大内容宽度" }), { target: { value: "1520" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "主卡片高度" }), { target: { value: "620" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "主标题字号" }), { target: { value: "58" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "产品标题字重" }), { target: { value: "650" } });
    expect(screen.getByRole("spinbutton", { name: "最大内容宽度" })).toHaveValue(1520);
    expect(screen.getByRole("spinbutton", { name: "主卡片高度" })).toHaveValue(620);
    expect(screen.getByRole("spinbutton", { name: "主标题字号" })).toHaveValue(58);
    expect(screen.getByRole("spinbutton", { name: "产品标题字重" })).toHaveValue(650);

    await user.click(screen.getByRole("checkbox", { name: "启用 Featured Machines 模块" }));
    expect(screen.getByRole("checkbox", { name: "启用 Featured Machines 模块" })).not.toBeChecked();
  });

  it("associates a real product and can override its image and ALT through the media library", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    await user.selectOptions(screen.getByRole("combobox", { name: "设备 1 关联产品" }), "laser-id");
    expect(screen.getByRole("textbox", { name: "设备 1 自定义产品名称" })).toHaveValue("Database Fiber Laser");
    expect(screen.getByRole("textbox", { name: "设备 1 主图片地址" })).toHaveValue("/products/database-laser.webp");
    expect(screen.getByRole("textbox", { name: "设备 1 图片替代文字" })).toHaveValue("Database fiber laser");

    await user.click(screen.getByRole("button", { name: "设备 1 从媒体库选择主图片" }));
    expect(screen.getByRole("textbox", { name: "设备 1 主图片地址" })).toHaveValue("/api/media/featured-selected");
    expect(screen.getByRole("textbox", { name: "设备 1 图片替代文字" })).toHaveValue("Selected ZYRON machine");
  });

  it("reorders slots, promotes a machine to flagship, and preserves exactly three slots", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    expect(machineIds()).toEqual(["featured-press-brake", "featured-fiber-laser", "featured-four-roll"]);
    await user.click(screen.getByRole("button", { name: "下移设备 1" }));
    expect(machineIds()).toEqual(["featured-fiber-laser", "featured-press-brake", "featured-four-roll"]);
    await user.click(screen.getByRole("button", { name: "设为主旗舰 Hydraulic Four-Roll Plate Rolling Machine" }));
    expect(machineIds()).toEqual(["featured-four-roll", "featured-fiber-laser", "featured-press-brake"]);
    expect(screen.getAllByTestId("featured-machine-editor-card")).toHaveLength(3);
    expect(screen.getAllByText("主旗舰")).toHaveLength(1);
  });

  it("edits independent desktop and mobile positioning and restores approved defaults", async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    fireEvent.change(screen.getByRole("spinbutton", { name: "设备 1 桌面缩放" }), { target: { value: "1.2" } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "设备 1 手机水平偏移" }), { target: { value: "18" } });
    expect(screen.getByRole("spinbutton", { name: "设备 1 桌面缩放" })).toHaveValue(1.2);
    expect(screen.getByRole("spinbutton", { name: "设备 1 手机水平偏移" })).toHaveValue(18);

    await user.click(screen.getByRole("button", { name: "恢复 Featured Machines 默认设置" }));
    expect(screen.getByRole("spinbutton", { name: "设备 1 桌面缩放" })).toHaveValue(0.92);
    expect(screen.getByRole("spinbutton", { name: "设备 1 手机水平偏移" })).toHaveValue(0);
  });

  it("adds the default node only when absent and opens the dedicated editor in PageBuilder", () => {
    const empty: PageDocument = { schemaVersion: 1, renderMode: "REPLACE_LEGACY", nodes: [] };
    const withNode = ensureFeaturedMachinesNode(empty);
    const repeated = ensureFeaturedMachinesNode(withNode);

    expect(withNode.nodes.filter((node) => node.type === "FEATURED_MACHINES")).toHaveLength(1);
    expect(repeated.nodes.filter((node) => node.type === "FEATURED_MACHINES")).toHaveLength(1);

    render(<PageBuilder
      page={{ id: "products-page", name: "Products", slug: "products", status: "DRAFT", version: 1, document: withNode }}
      canPublish
      onPersist={vi.fn()}
      productOptions={productOptions}
    />);

    expect(document.querySelector("[data-featured-machines-editor]")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "设备 1 关联产品" })).toBeInTheDocument();
  });
});
