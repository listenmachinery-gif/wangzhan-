import { describe, expect, it } from "vitest";

import {
  createProductDetailDraft,
  productDetailDocument,
  shouldInitializeProductDetail,
} from "@/lib/product-detail/migration";

const source = {
  productId: "press-1",
  slug: "verified-press",
  name: "Verified Press",
  summary: "A product-specific summary.",
  description: "A verified description for this press.",
  categoryName: "Press Machines",
  image: "/products/verified-press.png",
  imageAlt: "Verified Press machine",
  modules: [
    { type: "OVERVIEW", data: { eyebrow: "OVERVIEW", title: "How the Verified Press Works", paragraphs: ["Product-specific working principle."] } },
    { type: "ADVANTAGES", data: { eyebrow: "ADVANTAGES", title: "Core Advantages", paragraphs: [], items: [{ title: "Rigid structure", text: "Verified frame construction.", image: "/products/frame.png", alt: "Rigid press frame" }] } },
    { type: "DETAIL_GALLERY", data: { eyebrow: "DETAILS", title: "Product Details", paragraphs: [], items: [{ image: "/products/detail.png", alt: "Press frame detail", title: "Frame", text: "Verified component description." }] } },
    { type: "MATERIAL_GUIDANCE", data: { eyebrow: "MATERIALS", title: "Material Versatility", paragraphs: ["Use only within rated capacity."], materials: ["Mild steel"], note: "Confirm grade before production." } },
    { type: "TECHNICAL", data: { eyebrow: "SPECIFICATIONS", title: "Technical Specifications", paragraphs: ["Verified model data."], columns: [{ key: "model", label: "Model" }, { key: "length", label: "Working length", unit: "mm" }], rows: [{ model: "VP-3200", length: "3200" }] } },
    { type: "OPTION_CAROUSEL", data: { eyebrow: "OPTIONS", title: "Optional Configurations", paragraphs: [], items: [{ image: "/products/guard.png", alt: "Safety guard", title: "Safety guard", text: "Optional configuration." }] } },
    { type: "APPLICATIONS", data: { eyebrow: "APPLICATIONS", title: "Industry Applications", paragraphs: [], items: [{ title: "Cabinets", text: "Cabinet panel production.", image: "/products/cabinet.png", alt: "Cabinet panel" }] } },
    { type: "CTA", data: { eyebrow: "REQUEST A QUOTE", title: "Discuss the Verified Press", paragraphs: ["Share your project requirements."], primaryCta: { label: "Request a Quote", href: "#request-a-quote" } } },
  ],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
};

describe("product detail migration", () => {
  it("maps product-specific content and preserves technical values and units byte-for-byte", () => {
    const draft = createProductDetailDraft(source);
    expect(draft.hero.title).toBe("Verified Press");
    expect(draft.sections.overview.title).toBe("How the Verified Press Works");
    expect(draft.sections["technical-specifications"].columns).toEqual([
      { key: "model", label: "Model", unit: "" },
      { key: "length", label: "Working length", unit: "mm" },
    ]);
    expect(draft.sections["technical-specifications"].rows[0].cells).toEqual({ model: "VP-3200", length: "3200" });
    expect(draft.sections["core-advantages"].items[0]).toMatchObject({ image: "/products/frame.png", imageAlt: "Rigid press frame" });
    expect(draft.sections["industry-applications"].items[0]).toMatchObject({ image: "/products/cabinet.png", imageAlt: "Cabinet panel" });
    expect(draft.migrationStatus).toBe("ready");
  });

  it("marks incomplete legacy-only pages for review instead of inventing facts", () => {
    const draft = createProductDetailDraft({ ...source, modules: [] });
    expect(draft.migrationStatus).toBe("needs-review");
    expect(draft.reviewNotes.length).toBeGreaterThan(0);
    expect(draft.sections["technical-specifications"].rows).toEqual([]);
  });

  it("creates an atomic replacement document and never reinitializes a managed page", () => {
    const document = productDetailDocument(createProductDetailDraft(source));
    expect(document.renderMode).toBe("REPLACE_LEGACY");
    expect(document.nodes).toHaveLength(1);
    expect(document.nodes[0].type).toBe("PRODUCT_DETAIL_PAGE");
    expect(shouldInitializeProductDetail(null)).toBe(true);
    expect(shouldInitializeProductDetail(document)).toBe(false);
  });
});

