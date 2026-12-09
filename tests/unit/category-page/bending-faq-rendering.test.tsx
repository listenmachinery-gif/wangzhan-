// @vitest-environment jsdom

import { render, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CategoryPageTemplate } from "@/components/category-page/CategoryPageTemplate";
import { productCategories } from "@/data/products";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-bending",
  slug: "bending-machines",
  name: "Bending Machines",
  summary: "Sheet metal bending and folding equipment.",
  description: "Industrial press brake and folding solutions.",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Forming",
};

function renderPage() {
  const document = createDefaultCategoryPageDocument(category, []);
  return render(<CategoryPageTemplate document={document} context={{
    category,
    products: [],
    productCategories,
    shippingHighlights: [],
  }} />);
}

describe("bending FAQ rendering", () => {
  it("server-renders all 30 answers and semantic headings while showing five questions", () => {
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;

    expect(within(faq).getByRole("heading", { level: 2, name: "Press Brake & Sheet Metal Folding Machine FAQs" })).toBeInTheDocument();
    expect(faq.querySelectorAll("section[data-faq-category] h3")).toHaveLength(6);
    expect(faq.querySelectorAll("h4")).toHaveLength(30);
    expect(faq.querySelectorAll("[data-faq-answer]")).toHaveLength(30);
    expect(within(faq).getAllByRole("heading", { level: 4 })).toHaveLength(5);
    expect(faq.textContent).toContain("A press brake is a machine used to bend sheet metal and plate");
    expect(faq.textContent).toContain("Include preferred CNC functions, tooling and automation requirements");
    expect(within(faq).getByRole("button", { name: "What is a press brake machine?" })).toHaveAttribute("aria-expanded", "true");
  });

  it("switches topics and expands the first question in the selected topic", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;
    const fundamentals = faq.querySelector("#faq-category-fundamentals") as HTMLElement;
    const selection = faq.querySelector("#faq-category-selection") as HTMLElement;

    expect(fundamentals).not.toHaveAttribute("hidden");
    expect(selection).toHaveAttribute("hidden");

    await user.click(within(faq).getByRole("button", { name: /Machine Selection/ }));

    expect(fundamentals).toHaveAttribute("hidden");
    expect(selection).not.toHaveAttribute("hidden");
    expect(within(faq).getAllByRole("heading", { level: 4 })).toHaveLength(5);
    expect(within(faq).getByRole("button", { name: "What is the difference between an NC and a CNC press brake?" })).toHaveAttribute("aria-expanded", "true");
  });

  it("searches across all categories and restores the selected category when cleared", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;
    const search = within(faq).getByPlaceholderText("Search technical questions...");

    await user.click(within(faq).getByRole("button", { name: /Machine Selection/ }));
    await user.type(search, "Y1 and Y2 axes");

    expect(within(faq).getByText("1 question")).toBeInTheDocument();
    expect(within(faq).getByRole("button", { name: "What are Y1 and Y2 axes on a CNC hydraulic press brake?" })).toBeInTheDocument();

    await user.clear(search);
    expect(within(faq).getByRole("button", { name: "What is the difference between an NC and a CNC press brake?" })).toBeInTheDocument();
    expect(within(faq).queryByRole("button", { name: "What are Y1 and Y2 axes on a CNC hydraulic press brake?" })).not.toBeInTheDocument();

    await user.type(search, "no-such-bending-faq-token");
    expect(within(faq).getByText("No matching questions found.")).toBeInTheDocument();
  });

  it("supports multiple open items and expand/collapse all", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;
    const second = within(faq).getByRole("button", { name: "How does a CNC press brake work?" });

    await user.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(within(faq).getByRole("button", { name: "What is a press brake machine?" })).toHaveAttribute("aria-expanded", "true");

    await user.click(within(faq).getByRole("button", { name: "Expand All" }));
    expect(within(faq).getAllByRole("button", { expanded: true })).toHaveLength(5);
    await user.click(within(faq).getByRole("button", { name: "Collapse All" }));
    expect(within(faq).queryAllByRole("button", { expanded: true })).toHaveLength(0);
  });

  it("uses verified CTA targets and preserves page order", () => {
    const { container } = renderPage();
    const order = [...container.querySelectorAll("#machine-selector, #core-components, #faq, #industry-applications")]
      .map((element) => element.id);
    const faq = container.querySelector("#faq") as HTMLElement;

    expect(order).toEqual(["machine-selector", "core-components", "faq", "industry-applications"]);
    expect(within(faq).getByRole("link", { name: /Talk to an Engineer/ })).toHaveAttribute("href", "/contact?category=bending-machines");
    expect(within(faq).getByRole("link", { name: /Explore Our Machines/ })).toHaveAttribute("href", "#product-range");
  });
});
