// @vitest-environment jsdom

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CategoryPageList } from "@/components/admin/category-pages/CategoryPageList";
import { CategoryModuleEditor } from "@/components/admin/category-pages/CategoryModuleEditor";
import { getAdminNavigation } from "@/components/admin/AdminSidebar";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { createCategoryBuilderNode, getCategoryModuleDefinitions } from "@/lib/category-page/admin";
import type { CategoryPageCategory } from "@/lib/category-page/types";
import type { Principal } from "@/lib/auth/permissions";

const principal: Principal = {
  id: "admin-1",
  name: "Admin",
  email: "admin@example.com",
  roles: ["SUPER_ADMIN"],
};

const category: CategoryPageCategory = {
  id: "category-1",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Cutting equipment",
  description: "Cutting equipment",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Cutting",
};

describe("category page administration", () => {
  it("adds a dedicated category-page entry to the existing CMS navigation", () => {
    expect(getAdminNavigation(principal)).toEqual(expect.arrayContaining([
      expect.objectContaining({ href: "/admin/category-pages", label: "产品类目页面" }),
    ]));
  });

  it("limits the module library to category modules and protects single-instance modules", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const definitions = getCategoryModuleDefinitions(document);

    expect(definitions.every((definition) => definition.type.startsWith("CATEGORY_"))).toBe(true);
    expect(definitions.some((definition) => definition.type === "CATEGORY_HERO")).toBe(false);
    expect(definitions.some((definition) => definition.type === "CATEGORY_STICKY_NAV")).toBe(false);
    expect(definitions.some((definition) => definition.type === "CATEGORY_FAQ")).toBe(true);
  });

  it("creates unique ids and anchors when a repeatable category module is added", () => {
    const document = createDefaultCategoryPageDocument({ ...category, slug: "bending-machines" }, []);
    const definition = getCategoryModuleDefinitions(document).find((item) => item.type === "CATEGORY_FAQ")!;
    const node = createCategoryBuilderNode(definition, document);

    expect(document.nodes.some((existing) => existing.id === node.id)).toBe(false);
    expect(document.nodes.some((existing) => (existing.content as Record<string, unknown>).anchorId === (node.content as Record<string, unknown>).anchorId)).toBe(false);
    expect((node.content as Record<string, unknown>).anchorId).toMatch(/^faq-\d+$/);
  });

  it("renders structured category controls without a raw JSON editor", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_PRODUCT_SERIES")!;
    render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);

    expect(screen.getByLabelText("模块标题")).toHaveValue("Five Machine Types.");
    expect(screen.getByLabelText("强调文字")).toHaveValue("One Complete Shearing Range.");
    expect(screen.getByLabelText("数据来源")).toHaveValue("MANUAL");
    expect(screen.getByLabelText("展示布局")).toHaveValue("STACKED_GLASS");
    expect(screen.getAllByLabelText("图片")).toHaveLength(5);
    expect(screen.getAllByLabelText("详情按钮文字")[0]).toHaveValue("View Guillotine Shear");
    expect(screen.queryByLabelText(/JSON/i)).not.toBeInTheDocument();
  });

  it("edits the unified machine-showcase hero and its right-side image", () => {
    const document = createDefaultCategoryPageDocument({ ...category, slug: "bending-machines" }, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_HERO")!;
    const { container } = render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);
    const editor = within(container);

    expect(editor.getByLabelText("展示布局")).toHaveValue("MACHINE_SHOWCASE");
    expect(editor.getByLabelText("模块标题")).toHaveValue("Shearing Machines");
    expect(editor.getByLabelText("图片")).toHaveValue("/_optimized/products/product-center-hero.webp");
    expect(editor.getByRole("button", { name: "从媒体库选择图片" })).toBeInTheDocument();
  });

  it("provides a valid editable default for the machine comparison module", () => {
    const genericDocument = createDefaultCategoryPageDocument({ ...category, slug: "bending-machines" }, []);
    const definition = getCategoryModuleDefinitions(genericDocument).find((item) => item.type === "CATEGORY_COMPARISON")!;
    const node = createCategoryBuilderNode(definition, genericDocument);

    expect(definition.contentSchema.safeParse(node.content).success).toBe(true);
    const { container } = render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);
    expect(within(container).getByLabelText("模块标题")).toHaveValue("Find the Right Machine Category for Your Production.");
    expect(within(container).getByText("对比产品")).toBeInTheDocument();
  });

  it("offers the reference comparison layout in the existing Shearing page editor", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_COMPARISON")!;

    const { container } = render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);
    const editor = within(container);

    expect(editor.getByLabelText("展示布局")).toHaveValue("SHEARING_MATRIX");
    expect(editor.getByLabelText("技术说明")).toHaveValue("Selection depends on material thickness, cutting length, accuracy and production demand.");
    expect(editor.getByText("对比表")).toBeInTheDocument();
  });

  it("exposes every laser comparison field through the existing category-page editor", () => {
    const document = createDefaultCategoryPageDocument({
      ...category,
      id: "category-laser",
      slug: "laser-cutting-machines",
      name: "Fiber Laser Cutting Machine Series",
    }, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_COMPARISON")!;

    const { container } = render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);
    const editor = within(container);

    expect(editor.getByLabelText("模块标题")).toHaveValue("Find the Right Fiber Laser Cutting Solution for Your Production.");
    expect(editor.getByLabelText("顶部小标题")).toHaveValue("MACHINE COMPARISON");
    expect(editor.getByLabelText("技术说明")).toHaveValue("Selection depends on material type, sheet dimensions, tube diameter, wall thickness, cutting accuracy and production volume.");
    expect(editor.getByLabelText("咨询标题")).toHaveValue("Not sure which laser cutting machine fits your application?");
    expect(editor.getByLabelText("咨询按钮链接")).toHaveValue("#machine-selector");
    expect(editor.getByText("对比表")).toBeInTheDocument();
  });

  it("edits selector copy inside the existing Shearing category-page editor", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_SHEARING_SELECTOR")!;

    const { container } = render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);
    const editor = within(container);

    expect(editor.getAllByLabelText("模块标题")[0]).toHaveValue("Find the Right Shearing Machine for Your Production");
    expect(editor.getByLabelText("切割长度字段名称")).toHaveValue("Required Cutting Length");
    expect(editor.getByLabelText("结果弹窗标题")).toHaveValue("YOUR MACHINE MATCHES");
  });

  it("edits only the Air Bending calculator copy in the existing category-page editor", () => {
    const document = createDefaultCategoryPageDocument({ ...category, id: "category-bending", slug: "bending-machines", name: "Bending Machines" }, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_SHEARING_SELECTOR")!;

    const { container } = render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);
    const editor = within(container);

    expect(editor.getByLabelText("展示布局")).toHaveValue("PRESS_BRAKE_TONNAGE_CALCULATOR");
    expect(editor.getAllByLabelText("模块标题")[0]).toHaveValue("Press Brake Bending Force Calculator");
    expect(editor.getByLabelText("抗拉强度字段名称")).toHaveValue("Tensile Strength (MPa)");
    expect(editor.getByLabelText("V 模开口字段名称")).toHaveValue("V-Die Opening V (mm)");
    expect(editor.getByLabelText("所需折弯力名称")).toHaveValue("Required Bending Force");
    expect(editor.getByLabelText("计算按钮文字")).toHaveValue("Calculate Bending Force");
    expect(editor.getByLabelText("输入修改后的提示文字")).toHaveValue("Inputs changed. Calculate again to refresh the result.");
    expect(editor.getByLabelText("计算结果免责声明")).toHaveValue("Air bending estimate only. Actual requirements depend on material properties, tooling geometry, and machine conditions. Verify press brake and tooling capacity before production.");
    expect(editor.queryByLabelText("默认安全余量（%）")).not.toBeInTheDocument();
    expect(editor.queryByText("说明内容模块")).not.toBeInTheDocument();
    expect(editor.queryByText("计算器常见问题")).not.toBeInTheDocument();
  });

  it("offers a valid reusable Core Components module and its complete visual controls", () => {
    const genericDocument = createDefaultCategoryPageDocument({ ...category, slug: "bending-machines" }, []);
    const definition = getCategoryModuleDefinitions(genericDocument).find((item) => item.type === "CATEGORY_CORE_COMPONENT_SHOWCASE")!;
    const genericNode = createCategoryBuilderNode(definition, genericDocument);

    expect(definition).toBeDefined();
    expect(definition.contentSchema.safeParse(genericNode.content).success).toBe(true);

    const shearingDocument = createDefaultCategoryPageDocument(category, []);
    const node = shearingDocument.nodes.find((item) => item.type === "CATEGORY_CORE_COMPONENT_SHOWCASE")!;
    const { container } = render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);
    const editor = within(container);

    expect(editor.getByLabelText("模块编号")).toHaveValue("01");
    expect(editor.getByLabelText("标题第一行")).toHaveValue("Precision");
    expect(editor.getByLabelText("标题第二行")).toHaveValue("Shearing Blades");
    expect(editor.getByLabelText("背景颜色")).toHaveValue("#F2F3F5");
    expect(editor.getByLabelText("标题颜色")).toHaveValue("#22262B");
    expect(editor.getByLabelText("强调颜色")).toHaveValue("#80C900");
    expect(editor.getByText("核心特性")).toBeInTheDocument();
    expect(editor.getByRole("button", { name: "从媒体库选择图片" })).toBeInTheDocument();
  });

  it("edits the shearing inquiry copy, services and submission labels in the existing page editor", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_INQUIRY")!;
    const { container } = render(<CategoryModuleEditor node={node} onChange={vi.fn()} />);
    const editor = within(container);

    expect(editor.getAllByLabelText("模块标题")[0]).toHaveValue("Tell Us About Your Shearing Requirements.");
    expect(editor.getByLabelText("提交按钮文字")).toHaveValue("Request a Quote");
    expect(editor.getByText("服务项目")).toBeInTheDocument();
    expect(editor.getAllByLabelText("模块标题")).toHaveLength(5);
  });

  it("edits, adds and keeps administrator-only FAQ fields in the existing page editor", async () => {
    const user = userEvent.setup();
    const document = createDefaultCategoryPageDocument(category, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_FAQ")!;
    const onChange = vi.fn();

    const { container } = render(<CategoryModuleEditor node={node} onChange={onChange} />);
    const editor = within(container);

    expect(editor.getByLabelText("搜索框占位文字")).toHaveValue("Search technical questions...");
    expect(editor.getAllByLabelText("问题")).toHaveLength(30);
    expect(editor.getAllByLabelText("后台备注（仅管理员可见）")).toHaveLength(30);
    expect(editor.getByDisplayValue(/authoritative model record/)).toBeInTheDocument();

    await user.click(editor.getAllByRole("button", { name: "下移第 1 项" })[1]);
    const reorderedContent = onChange.mock.calls.at(-1)?.[0] as {
      categories: Array<{ items: Array<{ id: string; order: number }> }>;
    };
    expect(reorderedContent.categories[0].items.slice(0, 2).map((item) => item.id)).toEqual(["q02", "q01"]);
    expect(reorderedContent.categories[0].items.map((item) => item.order)).toEqual([1, 2, 3, 4, 5]);

    await user.click(editor.getAllByRole("button", { name: "添加FAQ 问题" })[0]);
    const nextContent = onChange.mock.calls.at(-1)?.[0] as { categories: Array<{ items: Array<{ id: string }> }> };
    expect(nextContent.categories[0].items).toHaveLength(6);
    expect(new Set(nextContent.categories[0].items.map((item) => item.id)).size).toBe(6);
  });

  it("lists all category records together with independent page state", () => {
    render(<CategoryPageList items={Array.from({ length: 8 }, (_, index) => ({
      id: `category-${index + 1}`,
      slug: `category-${index + 1}`,
      name: `Category ${index + 1}`,
      productCount: index,
      page: index === 0 ? { id: "page-1", status: "PUBLISHED", version: 3, updatedAt: "2026-12-01T00:00:00.000Z" } : null,
    }))} canWrite />);

    expect(screen.getAllByTestId("category-page-row")).toHaveLength(8);
    expect(screen.getByRole("link", { name: "编辑 Category 1" })).toHaveAttribute("href", "/admin/category-pages/category-1");
    expect(screen.getAllByRole("button", { name: /初始化/ })).toHaveLength(7);
  });
});
