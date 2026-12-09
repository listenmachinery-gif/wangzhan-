// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CategoryModuleEditor } from "@/components/admin/category-pages/CategoryModuleEditor";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Cutting equipment",
  description: "Cutting equipment",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Cutting",
};

const laserCategory: CategoryPageCategory = {
  ...category,
  id: "category-laser",
  slug: "laser-cutting-machines",
  name: "Laser Cutting Machines",
};

describe("category overview module editor", () => {
  it("shows upgraded Shearing diagram fields and returns normalized editable annotations", () => {
    const document = createDefaultCategoryPageDocument(category, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_OVERVIEW")!;
    const legacyContent: Record<string, unknown> = {
      ...(node.content as Record<string, unknown>),
      eyebrow: "OVERVIEW",
      title: "A Complete Range of Sheet Metal Cutting Solutions",
      paragraphs: [
        "A shearing machine is an essential piece of equipment in modern sheet metal fabrication. As a sheet metal cutting machine, it uses opposing cutting blades to separate metal sheets and plates along a straight line, preparing accurate blanks for subsequent manufacturing processes.",
      ],
      image: "/_optimized/products/shearing/small-electric/showcase/front-left.webp",
    };
    delete legacyContent.layout;
    delete legacyContent.diagramAnnotations;
    const onChange = vi.fn();

    render(<CategoryModuleEditor node={{ ...node, content: legacyContent as typeof node.content }} onChange={onChange} />);

    expect(screen.getByLabelText("展示布局")).toHaveValue("SHEARING_DIAGRAM");
    expect(screen.getByLabelText("图示位置")).toHaveValue("CENTER");
    expect(screen.getByLabelText("图片")).toHaveValue("/_optimized/products/shearing/overview/guillotine-vs-swing-beam-shear-cutting-mechanism.webp");
    expect(screen.getAllByLabelText("标注文字")).toHaveLength(10);
    expect(screen.queryByLabelText("加粗关键词")).not.toBeInTheDocument();
    expect(screen.getAllByLabelText("横向位置（%）")[0]).toHaveValue(24.2);

    fireEvent.change(screen.getAllByLabelText("标注文字")[0], { target: { value: "Upper Blade" } });

    const updated = onChange.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(updated.title).toBe("What Is a Shearing Machine?");
    expect(updated.layout).toBe("SHEARING_DIAGRAM");
    expect((updated.diagramAnnotations as Array<{ text: string }>)[0].text).toBe("Upper Blade");
  });

  it("exposes all laser FAQ categories and questions through the existing page editor", () => {
    const document = createDefaultCategoryPageDocument(laserCategory, []);
    const node = document.nodes.find((item) => item.type === "CATEGORY_FAQ")!;
    const onChange = vi.fn();

    render(<CategoryModuleEditor node={node} onChange={onChange} />);

    expect(screen.getByDisplayValue("Machine Fundamentals")).toHaveAccessibleName("模块标题");
    expect(screen.getAllByLabelText("问题")).toHaveLength(30);
    expect(screen.getAllByLabelText("回答")).toHaveLength(30);

    fireEvent.change(screen.getByDisplayValue("Machine Fundamentals"), { target: { value: "Edited Machine Fundamentals" } });

    const updated = onChange.mock.calls.at(-1)?.[0] as { categories: Array<{ title: string }> };
    expect(updated.categories[0]?.title).toBe("Edited Machine Fundamentals");
  });
});
