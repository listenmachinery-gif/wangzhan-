// @vitest-environment jsdom

import { render, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CategoryPageTemplate } from "@/components/category-page/CategoryPageTemplate";
import { productCategories } from "@/data/products";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-laser",
  slug: "laser-cutting-machines",
  name: "Laser Cutting Machines",
  summary: "Fiber laser cutting equipment.",
  description: "Industrial sheet and tube laser cutting solutions.",
  heroImage: "/_optimized/products/product-center-hero.webp",
  capability: "Precision Laser Cutting",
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

describe("laser FAQ rendering", () => {
  it("keeps all thirty answers in the rendered document while showing one five-question topic", () => {
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;

    expect(within(faq).getByRole("heading", { level: 2, name: "Fiber Laser Cutting Machine FAQs" })).toBeInTheDocument();
    expect(faq.querySelectorAll("section[data-faq-category] h3")).toHaveLength(6);
    expect(faq.querySelectorAll("h4")).toHaveLength(30);
    expect(faq.querySelectorAll("[data-faq-answer]")).toHaveLength(30);
    expect(within(faq).getAllByRole("heading", { level: 4 })).toHaveLength(5);
    expect(faq.textContent).toContain("A fiber laser cutting machine is a CNC-controlled metal cutting system");
    expect(faq.textContent).toContain("Providing representative CAD drawings and sample parts");
    expect(within(faq).getByRole("button", { name: "What is a fiber laser cutting machine?" })).toHaveAttribute("aria-expanded", "true");
  });

  it("switches topics with the keyboard and opens the selected topic's first question", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;
    const fundamentals = faq.querySelector("#faq-category-machine-fundamentals") as HTMLElement;
    const maintenance = faq.querySelector("#faq-category-laser-technology-maintenance") as HTMLElement;
    const topic = within(faq).getByRole("button", { name: /Laser Technology & Maintenance/ });

    topic.focus();
    await user.keyboard("{Enter}");

    expect(fundamentals).toHaveAttribute("hidden");
    expect(maintenance).not.toHaveAttribute("hidden");
    expect(within(faq).getAllByRole("heading", { level: 4 })).toHaveLength(5);
    expect(within(faq).getByRole("button", { name: "What are the main components of a CNC fiber laser cutting machine?" })).toHaveAttribute("aria-expanded", "true");
  });

  it("searches question and answer copy across categories and exposes an empty state", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;
    const search = within(faq).getByPlaceholderText("Search technical questions...");

    await user.type(search, "copper and brass");
    expect(within(faq).getByText("2 questions")).toBeInTheDocument();
    expect(within(faq).getByRole("button", { name: "What materials can a fiber laser cutting machine cut?" })).toBeInTheDocument();
    expect(within(faq).getByRole("button", { name: "Can fiber laser cutting machines cut aluminum, copper and brass?" })).toBeInTheDocument();

    await user.clear(search);
    await user.type(search, "no-such-laser-faq-token");
    expect(within(faq).getByText("No matching questions found.")).toBeInTheDocument();
  });

  it("supports multiple open questions and expands or collapses the visible topic", async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const faq = container.querySelector("#faq") as HTMLElement;
    const second = within(faq).getByRole("button", { name: "How does a CNC fiber laser cutting machine work?" });

    await user.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(within(faq).getByRole("button", { name: "What is a fiber laser cutting machine?" })).toHaveAttribute("aria-expanded", "true");

    await user.click(within(faq).getByRole("button", { name: "Expand All" }));
    expect(within(faq).getAllByRole("button", { expanded: true })).toHaveLength(5);
    await user.click(within(faq).getByRole("button", { name: "Collapse All" }));
    expect(within(faq).queryAllByRole("button", { expanded: true })).toHaveLength(0);
  });

  it("preserves the shared CTA targets and page module order", () => {
    const { container } = renderPage();
    const order = [...container.querySelectorAll("#machine-selector, #core-components, #faq, #industry-applications")]
      .map((element) => element.id);
    const faq = container.querySelector("#faq") as HTMLElement;

    expect(order).toEqual(["machine-selector", "core-components", "faq", "industry-applications"]);
    expect(within(faq).getByRole("link", { name: /Ask Our Engineers/ })).toHaveAttribute("href", "#get-a-quote");
    expect(within(faq).getByRole("link", { name: /Explore Products/ })).toHaveAttribute("href", "#product-range");
  });
});
