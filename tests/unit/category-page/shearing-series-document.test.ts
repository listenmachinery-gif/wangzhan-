import { describe, expect, it } from "vitest";

import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import { pageDocumentSchema } from "@/lib/page-builder/schema";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";

const category: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Sheet metal cutting machines",
  description: "Industrial sheet metal cutting solutions.",
  heroImage: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp",
  capability: "Sheet Metal Cutting",
};

const products: CategoryPageProduct[] = [
  ["foot-shear", "Foot Shearing Machine", "/_optimized/products/shearing/foot-operated-shearing-machine-transparent.webp"],
  ["compact-electric-shearing-machine", "Small Electric Shearing Machine", "/_optimized/products/shearing/small-electric-shearing-machine-transparent.webp"],
  ["energy-saving-electric-shearing-machine", "Energy-Saving Electric Shearing Machine", "/_optimized/products/shearing/energy-saving-electric-shearing-machine-transparent.webp"],
  ["hydraulic-swing-beam-shear", "Hydraulic Swing Beam Shearing Machine", "/_optimized/products/shearing/hydraulic-swing-beam-shearing-machine-transparent.webp"],
  ["hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine", "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp"],
].map(([slug, name, image]) => ({ id: `product-${slug}`, slug, name, image, summary: `${name} by ZYRON.` }));

describe("shearing series page document", () => {
  it("places the smart selector directly after machine comparison", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const parsed = pageDocumentSchema.parse(document);

    expect(parsed.nodes.map((node) => node.type)).toEqual([
      "CATEGORY_HERO",
      "CATEGORY_STICKY_NAV",
      "CATEGORY_OVERVIEW",
      "CATEGORY_PRODUCT_SERIES",
      "CATEGORY_COMPARISON",
      "CATEGORY_SHEARING_SELECTOR",
      "CATEGORY_CORE_COMPONENT_SHOWCASE",
      "CATEGORY_FAQ",
      "CATEGORY_APPLICATIONS",
      "CATEGORY_INQUIRY",
    ]);
    expect(parsed.nodes.filter((node) => node.type !== "CATEGORY_STICKY_NAV" && (node.content as Record<string, unknown>).showInNavigation === true).map((node) => (node.content as Record<string, unknown>).navigationLabel)).toEqual([
      "Overview",
      "Product Range",
      "Machine Comparison",
      "Smart Machine Selector",
      "Core Components",
      "FAQ",
      "Industry Applications",
      "Request a Quote",
    ]);
  });

  it("uses an editable shearing inquiry immediately after Industry Applications", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const applicationsIndex = document.nodes.findIndex((node) => node.type === "CATEGORY_APPLICATIONS");
    const inquiryIndex = document.nodes.findIndex((node) => node.type === "CATEGORY_INQUIRY");
    const inquiry = document.nodes[inquiryIndex];

    expect(inquiryIndex).toBe(applicationsIndex + 1);
    expect(inquiry?.content).toMatchObject({
      anchorId: "get-a-quote",
      navigationLabel: "Request a Quote",
      eyebrow: "REQUEST A QUOTE",
      title: "Tell Us About Your Shearing Requirements.",
      submitLabel: "Request a Quote",
    });
    expect((inquiry?.content as { services: unknown[] }).services).toHaveLength(4);
  });

  it("uses the requested selector copy and cutting-length field label", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const selector = document.nodes.find((node) => node.type === "CATEGORY_SHEARING_SELECTOR");

    expect(selector?.content).toMatchObject({
      eyebrow: "SMART MACHINE SELECTOR",
      title: "Find the Right Shearing Machine for Your Production",
      description: "Match your material, cutting thickness and working width with the right machine.",
      formTitle: "YOUR CUTTING REQUIREMENTS",
      lengthLabel: "Required Cutting Length",
      submitLabel: "FIND MY MACHINE",
      modalTitle: "YOUR MACHINE MATCHES",
    });
  });

  it("keeps all five remaining shearing machines in the product range", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const productRange = document.nodes.find((node) => node.type === "CATEGORY_PRODUCT_SERIES");
    expect(productRange).toBeDefined();
    expect((productRange?.content as { manualItems: unknown[] }).manualItems).toHaveLength(5);
    expect((productRange?.content as { manualItems: Array<{ name: string }> }).manualItems.map((item) => item.name)).toEqual([
      "Hydraulic Guillotine Shearing Machine",
      "Hydraulic Swing Beam Shearing Machine",
      "Energy-Saving Electric Shearing Machine",
      "Small Electric Shearing Machine",
      "Foot Shearing Machine",
    ]);
    expect(productRange?.content).toMatchObject({
      eyebrow: "PRODUCT RANGE",
      title: "Five Machine Types.",
      highlight: "One Complete Shearing Range.",
      description: "Explore manual, electric and hydraulic sheet metal shearing solutions for different production requirements.",
      layout: "STACKED_GLASS",
    });
    expect((productRange?.content as { manualItems: Array<{ image: string; detailsLabel: string; model: string }> }).manualItems.map((item) => ({
      image: item.image,
      detailsLabel: item.detailsLabel,
      model: item.model,
    }))).toEqual([
      { image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-hero.webp", detailsLabel: "View Guillotine Shear", model: "QC11K" },
      { image: "/_optimized/products/shearing/product-range/hydraulic-swing-beam-shearing-machine.webp", detailsLabel: "View Swing Beam Shear", model: "QC12Y" },
      { image: "/_optimized/products/shearing/product-range/energy-saving-electric-shearing-machine.webp", detailsLabel: "View Energy-Saving Shear", model: "Q11G" },
      { image: "/_optimized/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.webp", detailsLabel: "View Small Electric Shear", model: "Q11G" },
      { image: "/_optimized/products/shearing/product-range/foot-operated-sheet-metal-shear.webp", detailsLabel: "View Foot Shear", model: "Q11" },
    ]);
  });

  it("uses the supplied text-only comparison matrix copy", () => {
    const document = createDefaultCategoryPageDocument(category, products);
    const comparison = document.nodes.find((node) => node.type === "CATEGORY_COMPARISON");

    expect(comparison?.content).toMatchObject({
      eyebrow: "MACHINE COMPARISON",
      title: "Find the Right Shearing Technology for Your Production.",
      description: "Compare our five shearing machine types, from manual foot-operated shears to electric and hydraulic shears, to identify the most suitable metal shearing equipment for your production requirements.",
      layout: "SHEARING_MATRIX",
      disclaimer: "Selection depends on material thickness, cutting length, accuracy and production demand.",
      secondaryDisclaimer: "",
      ctaHref: "#machine-selector",
    });
    expect((comparison?.content as { comparison: { headers: string[]; rows: string[][] } }).comparison).toEqual({
      headers: ["COMPARISON ITEM", "Foot Shearing Machine", "Small Electric Shearing Machine", "Energy-Saving Electric Shearing Machine", "Hydraulic Swing Beam Shearing Machine", "Hydraulic Guillotine Shearing Machine"],
      rows: [
        ["Drive System", "Manual", "Motor Driven", "Efficient Motor Drive", "Hydraulic", "Hydraulic"],
        ["Typical Capacity", "Thin Sheet / Short Length", "Light-Duty Sheet Metal", "Medium Sheet Metal", "Medium to Thick Plates", "Heavy-Duty Plates"],
        ["Cutting Precision", "Basic", "Good", "Good to High", "Stable", "High"],
        ["Production Volume", "Low", "Low to Medium", "Medium", "Medium to High", "High"],
        ["Best For", "Simple Manual Cutting", "Small Workshops", "Efficient Daily Production", "General Industrial Use", "High-Accuracy Heavy Work"],
        ["Key Advantage", "Compact & Economical", "Easy Operation", "Lower Energy Consumption", "Reliable & Versatile", "Powerful & Precise"],
      ],
    });
  });
});
