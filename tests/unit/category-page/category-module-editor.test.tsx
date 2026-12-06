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
  heroImage: "/products/product-center-hero.png",
  capability: "Precision Cutting",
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
      image: "/products/shearing/small-electric/showcase/front-left.webp",
    };
    delete legacyContent.layout;
    delete legacyContent.diagramAnnotations;
    const onChange = vi.fn();

    render(<CategoryModuleEditor node={{ ...node, content: legacyContent as typeof node.content }} onChange={onChange} />);

    expect(screen.getByLabelText("展示布局")).toHaveValue("SHEARING_DIAGRAM");
    expect(screen.getByLabelText("图示位置")).toHaveValue("CENTER");
    expect(screen.getByLabelText("图片")).toHaveValue("/products/shearing/overview/guillotine-vs-swing-beam-shear-cutting-mechanism.png");
    expect(screen.getAllByLabelText("标注文字")).toHaveLength(10);
    expect(screen.queryByLabelText("加粗关键词")).not.toBeInTheDocument();
    expect(screen.getAllByLabelText("横向位置（%）")[0]).toHaveValue(24.2);

    fireEvent.change(screen.getAllByLabelText("标注文字")[0], { target: { value: "Upper Blade" } });

    const updated = onChange.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(updated.title).toBe("What Is a Shearing Machine?");
    expect(updated.layout).toBe("SHEARING_DIAGRAM");
    expect((updated.diagramAnnotations as Array<{ text: string }>)[0].text).toBe("Upper Blade");
  });
});
