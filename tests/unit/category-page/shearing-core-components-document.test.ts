import { describe, expect, it } from "vitest";

import {
  createShearingCoreComponentsContent,
  ensureShearingCoreComponentsModule,
} from "@/lib/category-page/shearing-core-components-document";
import { categoryCoreComponentShowcaseContentSchema } from "@/lib/category-page/schemas";
import type { PageDocument } from "@/lib/page-builder/schema";

describe("shearing core components document", () => {
  it("creates the exact editable blade showcase content", () => {
    const content = categoryCoreComponentShowcaseContentSchema.parse(createShearingCoreComponentsContent());

    expect(content).toMatchObject({
      anchorId: "core-components",
      navigationLabel: "Core Components",
      moduleNumber: "01",
      eyebrow: "CORE COMPONENTS",
      titleLineOne: "Precision",
      titleLineTwo: "Shearing Blades",
      subtitle: "Engineered for Precision. Built to Last.",
      image: "/_optimized/products/shearing/core-components/precision-shearing-blades.webp",
      imageAlt: "ZYRON precision shearing machine blades made from high-alloy tool steel with four cutting edges.",
      backgroundColor: "#F2F3F5",
      titleColor: "#22262B",
      accentColor: "#80C900",
    });
    expect(content.description).toBe("Crafted from premium high-alloy tool steel, ZYRON shearing blades undergo precision machining and fine grinding to achieve exceptional edge accuracy, superior wear resistance and extended service life. The four-edge design maximizes blade utilization while ensuring clean, consistent cutting performance.");
    expect(content.points).toEqual([
      { id: "high-alloy", title: "High-Alloy", description: "Premium Tool Steel" },
      { id: "precision-grinding", title: "±0.01 mm", description: "Precision Grinding" },
      { id: "wear-resistance", title: "High Wear", description: "Resistance" },
      { id: "four-edges", title: "4 Edges", description: "Extended Blade Life" },
    ]);
  });

  it("inserts the showcase once before FAQ and normalizes the sticky navigation names", () => {
    const source: PageDocument = {
      schemaVersion: 1,
      renderMode: "REPLACE_LEGACY",
      nodes: [
        { id: "hero", type: "CATEGORY_HERO", content: { enabled: true, anchorId: "hero", navigationLabel: "Hero", showInNavigation: true }, style: {} },
        { id: "nav", type: "CATEGORY_STICKY_NAV", content: { enabled: true, anchorId: "section-navigation", navigationLabel: "Navigation", showInNavigation: false, stickyOffset: 64, quoteLabel: "" }, style: {} },
        { id: "overview", type: "CATEGORY_OVERVIEW", content: { enabled: true, anchorId: "overview", navigationLabel: "Old", showInNavigation: true }, style: {} },
        { id: "range", type: "CATEGORY_PRODUCT_SERIES", content: { enabled: true, anchorId: "product-range", navigationLabel: "Old", showInNavigation: true }, style: {} },
        { id: "comparison", type: "CATEGORY_COMPARISON", content: { enabled: true, anchorId: "machine-comparison", navigationLabel: "Old", showInNavigation: true }, style: {} },
        { id: "selector", type: "CATEGORY_SHEARING_SELECTOR", content: { enabled: true, anchorId: "machine-selector", navigationLabel: "Machine Selector", showInNavigation: true }, style: {} },
        { id: "faq", type: "CATEGORY_FAQ", content: { enabled: true, anchorId: "faq", navigationLabel: "Old FAQ", showInNavigation: true }, style: {} },
        { id: "applications", type: "CATEGORY_APPLICATIONS", content: { enabled: true, anchorId: "industry-applications", navigationLabel: "Old", showInNavigation: true }, style: {} },
      ],
    };

    const once = ensureShearingCoreComponentsModule(source);
    const twice = ensureShearingCoreComponentsModule(once);

    expect(once.nodes.map((node) => node.type)).toEqual([
      "CATEGORY_HERO",
      "CATEGORY_STICKY_NAV",
      "CATEGORY_OVERVIEW",
      "CATEGORY_PRODUCT_SERIES",
      "CATEGORY_COMPARISON",
      "CATEGORY_SHEARING_SELECTOR",
      "CATEGORY_CORE_COMPONENT_SHOWCASE",
      "CATEGORY_FAQ",
      "CATEGORY_APPLICATIONS",
    ]);
    expect(once.nodes.find((node) => node.type === "CATEGORY_STICKY_NAV")?.content).toMatchObject({ stickyOffset: 72 });
    expect(once.nodes.find((node) => node.type === "CATEGORY_HERO")?.content).toMatchObject({ showInNavigation: false });
    expect(once.nodes.filter((node) => node.type !== "CATEGORY_STICKY_NAV" && (node.content as { showInNavigation?: boolean }).showInNavigation).map((node) => (node.content as { navigationLabel: string }).navigationLabel)).toEqual([
      "Overview",
      "Product Range",
      "Machine Comparison",
      "Smart Machine Selector",
      "Core Components",
      "FAQ",
      "Industry Applications",
    ]);
    expect(twice.nodes.filter((node) => node.type === "CATEGORY_CORE_COMPONENT_SHOWCASE")).toHaveLength(1);
    expect(twice).toEqual(once);
  });

  it("preserves administrator-edited showcase content when repositioning it", () => {
    const content = { ...createShearingCoreComponentsContent(), subtitle: "Administrator copy" };
    const source: PageDocument = {
      schemaVersion: 1,
      renderMode: "REPLACE_LEGACY",
      nodes: [
        { id: "core", type: "CATEGORY_CORE_COMPONENT_SHOWCASE", content, style: {} },
        { id: "faq", type: "CATEGORY_FAQ", content: { enabled: true, anchorId: "faq", navigationLabel: "FAQ", showInNavigation: true }, style: {} },
      ],
    };

    const result = ensureShearingCoreComponentsModule(source);
    expect(result.nodes[0]?.content).toMatchObject({ subtitle: "Administrator copy" });
  });
});
