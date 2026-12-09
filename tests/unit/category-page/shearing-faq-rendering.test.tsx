// @vitest-environment jsdom

import { render, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CategoryPageTemplate } from "@/components/category-page/CategoryPageTemplate";
import { productCategories } from "@/data/products";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Straight cutting equipment.",
  description: "Industrial sheet metal cutting solutions.",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Cutting",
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

describe("shearing FAQ rendering", () => {
  it("server-renders all 30 answers with semantic headings while keeping administrator notes private", () => {
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;

    expect(faq).toBeInTheDocument();
    expect(within(faq).getByRole("heading", { level: 2, name: "Shearing Machine FAQs" })).toBeInTheDocument();
    expect(faq.querySelectorAll("section[data-faq-category] h3")).toHaveLength(6);
    expect(faq.querySelectorAll("h4")).toHaveLength(30);
    expect(within(faq).getAllByRole("heading", { level: 4 })).toHaveLength(5);
    expect(faq.querySelectorAll("[data-faq-answer]")).toHaveLength(30);
    expect(faq.textContent).toContain("A shearing machine, also known as a sheet metal shear");
    expect(faq.textContent).not.toContain("authoritative model record");
    expect(within(faq).getByRole("button", { name: "What is a shearing machine used for?" })).toHaveAttribute("aria-expanded", "true");
  });

  it("searches all FAQ text, supports multiple open items and expand/collapse all", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;
    const q02 = within(faq).getByRole("button", { name: "How does a sheet metal shearing machine work?" });

    await user.click(q02);
    expect(q02).toHaveAttribute("aria-expanded", "true");
    expect(within(faq).getByRole("button", { name: "What is a shearing machine used for?" })).toHaveAttribute("aria-expanded", "true");

    await user.click(within(faq).getByRole("button", { name: "Expand All" }));
    expect(within(faq).getAllByRole("button", { expanded: true })).toHaveLength(5);
    await user.click(within(faq).getByRole("button", { name: "Collapse All" }));
    expect(within(faq).queryAllByRole("button", { expanded: true })).toHaveLength(0);

    await user.type(within(faq).getByPlaceholderText("Search technical questions..."), "QC11K-6×3200");
    expect(within(faq).getByText("1 question")).toBeInTheDocument();
    expect(within(faq).getByRole("button", { name: "How thick can a 6 mm hydraulic shearing machine cut?" })).toBeInTheDocument();
    expect(within(faq).queryByRole("button", { name: "What is a shearing machine used for?" })).not.toBeInTheDocument();

    await user.clear(within(faq).getByPlaceholderText("Search technical questions..."));
    await user.type(within(faq).getByPlaceholderText("Search technical questions..."), "no-such-question-token");
    expect(within(faq).getByText("No matching questions found.")).toBeInTheDocument();
  });

  it("shows only the selected five-question topic outside search mode", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;
    const fundamentals = faq.querySelector("#faq-category-fundamentals") as HTMLElement;
    const selection = faq.querySelector("#faq-category-selection") as HTMLElement;

    expect(fundamentals).not.toHaveAttribute("hidden");
    expect(selection).toHaveAttribute("hidden");
    expect(within(faq).getAllByRole("heading", { level: 4 })).toHaveLength(5);

    await user.click(within(faq).getByRole("button", { name: /Machine Selection/ }));
    expect(fundamentals).toHaveAttribute("hidden");
    expect(selection).not.toHaveAttribute("hidden");
    expect(within(faq).getAllByRole("heading", { level: 4 })).toHaveLength(5);
    expect(within(faq).getByRole("button", { name: "What is a foot shearing machine best used for?" })).toHaveAttribute("aria-expanded", "true");
    expect(within(faq).queryByRole("button", { name: "What is a shearing machine used for?" })).not.toBeInTheDocument();
  });

  it("uses real CTA targets and follows the selector in document order", () => {
    const { container } = renderPage();
    const order = [...container.querySelectorAll("#machine-selector, #faq, #industry-applications")].map((element) => element.id);
    expect(order).toEqual(["machine-selector", "faq", "industry-applications"]);
    const faq = container.querySelector("#faq") as HTMLElement;
    expect(within(faq).getByRole("link", { name: /Talk to an Engineer/ })).toHaveAttribute("href", "/contact?category=shearing-machines");
    expect(within(faq).getByRole("link", { name: /Find Your Machine/ })).toHaveAttribute("href", "#machine-selector");
  });
});
