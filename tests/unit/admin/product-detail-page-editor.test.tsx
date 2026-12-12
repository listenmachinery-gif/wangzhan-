// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProductDetailPageEditor } from "@/components/admin/product-detail/ProductDetailPageEditor";
import { PageRenderer } from "@/components/page-builder/PageRenderer";
import { upgradeHydraulicGuillotineProductDetailContent } from "@/lib/product-detail/hydraulic-guillotine-content";
import { createProductDetailDraft, productDetailDocument } from "@/lib/product-detail/migration";
import { getComponentDefinition } from "@/lib/page-builder/registry";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "@/lib/product-detail/schema";

const content = createProductDetailDraft({
  productId: "product-1",
  slug: "test-machine",
  name: "Test Machine",
  summary: "Verified summary.",
  description: "Verified overview.",
  categoryName: "Test Machines",
  image: "/products/test-machine.png",
  imageAlt: "ZYRON Test Machine",
  modules: [],
  legacy: {
    highlights: ["Rigid frame"],
    specs: [{ label: "Model", value: "TM-100" }],
    applications: ["Metal fabrication"],
    options: ["Safety guard"],
  },
});

afterEach(cleanup);

describe("unified product detail page builder", () => {
  it("registers and server-renders the complete product page component", () => {
    const definition = getComponentDefinition("PRODUCT_DETAIL_PAGE");
    expect(definition?.label).toBe("统一产品详情页");
    expect(definition?.contentSchema.safeParse(content).success).toBe(true);

    render(<PageRenderer document={productDetailDocument(content)} />);
    expect(screen.getByRole("heading", { level: 1, name: "Test Machine" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Product sections" })).toBeInTheDocument();
  });

  it("edits English content through Chinese structured controls", () => {
    const onChange = vi.fn();
    render(<ProductDetailPageEditor content={content} onChange={onChange} />);

    expect(screen.getByRole("tab", { name: "Banner" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "技术参数" })).toBeInTheDocument();
    expect(screen.getByLabelText("Banner 核心标语")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Banner 主标题"), { target: { value: "Updated Machine" } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
      hero: expect.objectContaining({ title: "Updated Machine" }),
    }));

    fireEvent.change(screen.getByLabelText("Banner 核心标语"), { target: { value: "Precision. Performance." } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
      hero: expect.objectContaining({ tagline: "Precision. Performance." }),
    }));

    expect(screen.queryByLabelText("Banner 背景图")).not.toBeInTheDocument();
  });

  it("lets an administrator explicitly complete migration review", () => {
    const onChange = vi.fn();
    render(<ProductDetailPageEditor content={{
      ...content,
      migrationStatus: "needs-review",
      reviewNotes: ["Confirm the migrated content."],
    }} onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "标记为已核对" }));

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
      migrationStatus: "ready",
      reviewNotes: [],
    }));
  });

  it("visually edits specification columns and rows without changing units", () => {
    const onChange = vi.fn();
    render(<ProductDetailPageEditor content={content} onChange={onChange} />);
    fireEvent.click(screen.getByRole("tab", { name: "技术参数" }));

    const panel = screen.getByRole("tabpanel", { name: "技术参数" });
    expect(within(panel).getByDisplayValue("Model")).toBeInTheDocument();
    fireEvent.click(within(panel).getByRole("button", { name: "新增参数列" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
      sections: expect.objectContaining({
        "technical-specifications": expect.objectContaining({
          columns: expect.arrayContaining([expect.objectContaining({ unit: "" })]),
        }),
      }),
    }));
    fireEvent.click(within(panel).getByRole("button", { name: "新增参数行" }));
    expect(onChange).toHaveBeenCalled();
  });

  it("stores a selected overview asset as stable CMS media with its alt text", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({
      items: [{
        id: "overview-media",
        originalName: "overview-machine.webp",
        mimeType: "image/webp",
        altText: "ZYRON machine overview",
        category: "Products",
        previewUrl: "/api/media/overview-media",
      }],
      nextCursor: null,
    })));
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ProductDetailPageEditor content={content} onChange={onChange} />);

    await user.click(screen.getByRole("tab", { name: "概览" }));
    await user.click(screen.getByRole("button", { name: "从媒体库选择概览图片" }));
    await user.click(await screen.findByRole("button", { name: /overview-machine\.webp/ }));

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
      sections: expect.objectContaining({
        overview: expect.objectContaining({
          image: expect.objectContaining({
            src: "/api/media/overview-media",
            alt: "ZYRON machine overview",
          }),
        }),
      }),
    }));
    fetchMock.mockRestore();
  });

  it("exposes editable material images for the hydraulic guillotine modules", async () => {
    const hydraulicBase = structuredClone(content);
    hydraulicBase.slug = "hydraulic-guillotine-shear";
    const hydraulic = upgradeHydraulicGuillotineProductDetailContent(hydraulicBase);
    render(<ProductDetailPageEditor content={hydraulic} onChange={vi.fn()} />);

    await userEvent.click(screen.getByRole("tab", { name: "材料适用" }));
    const panel = screen.getByRole("tabpanel", { name: "材料适用" });
    expect(within(panel).getAllByRole("button", { name: "从媒体库选择材料图片" })).toHaveLength(6);
    expect(within(panel).getAllByLabelText("材料图片 ALT")).toHaveLength(6);
  });

  it("shows the required 1448 × 1086 image size for product detail uploads", async () => {
    const hydraulicBase = structuredClone(content);
    hydraulicBase.slug = "hydraulic-guillotine-shear";
    const hydraulic = upgradeHydraulicGuillotineProductDetailContent(hydraulicBase);
    render(<ProductDetailPageEditor content={hydraulic} onChange={vi.fn()} />);

    await userEvent.click(screen.getByRole("tab", { name: "产品细节" }));
    const panel = screen.getByRole("tabpanel", { name: "产品细节" });
    expect(within(panel).getAllByText("建议尺寸：1448 × 1086 px（4:3）")).toHaveLength(6);
  });

  it("removes the product or workpiece field for the five shearing product pages only", () => {
    const shearingSlugs = [
      "hydraulic-guillotine-shear",
      "hydraulic-swing-beam-shear",
      "energy-saving-electric-shearing-machine",
      "compact-electric-shearing-machine",
      "foot-shear",
    ];

    for (const slug of shearingSlugs) {
      const shearingContent = { ...structuredClone(content), slug };
      const view = render(<ProductDetailPageEditor content={shearingContent} onChange={vi.fn()} />);
      fireEvent.click(screen.getByRole("tab", { name: "行业应用" }));
      expect(screen.queryByLabelText("对应产品或工件")).not.toBeInTheDocument();
      view.unmount();
    }

    render(<ProductDetailPageEditor content={content} onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("tab", { name: "行业应用" }));
    expect(screen.getAllByLabelText("对应产品或工件").length).toBeGreaterThan(0);
  });

  it("replaces Optional Configurations with editable Related Machines controls for Foot Shear", async () => {
    const footShear = {
      ...structuredClone(content),
      slug: "foot-shear",
      sections: {
        ...structuredClone(content.sections),
        "related-products": {
          eyebrow: "RELATED MACHINES",
          title: "Explore More Shearing Solutions",
          description: "Compare other ZYRON shearing machines.",
          items: [{
            id: "small-electric-shear",
            title: "Small Electric Shearing Machine",
            description: "Compact electric sheet cutting for routine workshop production.",
            image: "/_optimized/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.webp",
            imageAlt: "ZYRON small electric shearing machine",
            href: "/products/small-electric-shearing-machine",
            ctaLabel: "Learn More",
          }],
        },
      },
    } as ProductDetailPageContent;
    const onChange = vi.fn();
    render(<ProductDetailPageEditor content={footShear} onChange={onChange} />);

    expect(screen.queryByRole("tab", { name: "可选配置" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "了解更多" }));
    const panel = screen.getByRole("tabpanel", { name: "了解更多" });

    expect(within(panel).getByLabelText("关联设备名称")).toHaveValue("Small Electric Shearing Machine");
    expect(within(panel).getByRole("button", { name: "从媒体库选择关联设备图片" })).toBeInTheDocument();
    fireEvent.change(within(panel).getByLabelText("关联设备名称"), { target: { value: "Updated Machine" } });
    fireEvent.blur(within(panel).getByLabelText("关联设备名称"));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
      sections: expect.objectContaining({
        "related-products": expect.objectContaining({
          items: [expect.objectContaining({ title: "Updated Machine" })],
        }),
      }),
    }));
  });

  it("keeps Related Machines editing mounted while a multiword required title is being typed", async () => {
    const initial = {
      ...structuredClone(content),
      slug: "foot-shear",
      sections: {
        ...structuredClone(content.sections),
        "related-products": {
          eyebrow: "RELATED MACHINES",
          title: "Explore More Shearing Solutions",
          description: "Compare other ZYRON shearing machines.",
          items: [{
            id: "small-electric-shear",
            title: "Small Electric Shearing Machine",
            description: "Compact electric sheet cutting for routine workshop production.",
            image: "/_optimized/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.webp",
            imageAlt: "ZYRON small electric shearing machine",
            href: "/products/small-electric-shearing-machine",
            ctaLabel: "Learn More",
          }],
        },
      },
    };

    function ParsingHarness() {
      const [raw, setRaw] = useState(initial);
      const parsed = productDetailPageContentSchema.safeParse(raw);
      if (!parsed.success) return <div role="alert">Invalid editor state</div>;
      return <ProductDetailPageEditor content={parsed.data} onChange={(next: ProductDetailPageContent) => setRaw(next as typeof initial)} />;
    }

    const user = userEvent.setup();
    render(<ParsingHarness />);
    await user.click(screen.getByRole("tab", { name: "了解更多" }));
    const input = screen.getByLabelText("关联设备名称");
    await user.clear(input);
    await user.type(input, "New Machine");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByLabelText("关联设备名称")).toHaveValue("New Machine");
    await user.tab();
    expect(screen.getByLabelText("关联设备名称")).toHaveValue("New Machine");
  });
});
