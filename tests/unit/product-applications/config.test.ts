import { describe, expect, it } from "vitest";

import {
  DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
  ensureProductApplicationsNode,
  normalizeProductApplicationsContent,
  productApplicationsContentSchema,
} from "@/lib/product-applications/config";
import type { PageDocument } from "@/lib/page-builder/schema";

describe("productApplicationsContentSchema", () => {
  it("provides the approved English reference defaults and six supplied application cards", () => {
    const parsed = productApplicationsContentSchema.parse(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);

    expect(parsed.enabled).toBe(true);
    expect(parsed.eyebrow).toBe("03 / APPLICATIONS");
    expect(parsed.title).toBe("From Sheet Metal to Real-World Applications.");
    expect(parsed.countLabel).toBe("06 APPLICATION AREAS");
    expect(parsed.appearance.maxWidth).toBe(1600);
    expect(parsed.appearance.desktopColumns).toBe(3);
    expect(parsed.appearance.imageAspectRatio).toBe(2.05);
    expect(parsed.appearance.titleSize).toBe(60);
    expect(parsed.cards).toHaveLength(6);
    expect(parsed.cards.map((card) => card.title)).toEqual([
      "Metal Components",
      "Enclosures & Cabinets",
      "Cylinders & Curved Parts",
      "HVAC Ductwork",
      "Stamped & Formed Parts",
      "Material Recycling",
    ]);
    expect(JSON.stringify(parsed)).not.toMatch(/[\u3400-\u9fff]/u);
  });

  it("accepts one to twelve cards and rejects duplicate stable IDs", () => {
    const oneCard = {
      ...DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
      cards: [DEFAULT_PRODUCT_APPLICATIONS_CONTENT.cards[0]],
    };
    const twelveCards = {
      ...DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
      cards: Array.from({ length: 12 }, (_, index) => ({
        ...DEFAULT_PRODUCT_APPLICATIONS_CONTENT.cards[index % 6],
        id: `application-${index + 1}`,
        order: index,
      })),
    };
    const duplicate = {
      ...DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
      cards: [
        DEFAULT_PRODUCT_APPLICATIONS_CONTENT.cards[0],
        { ...DEFAULT_PRODUCT_APPLICATIONS_CONTENT.cards[1], id: DEFAULT_PRODUCT_APPLICATIONS_CONTENT.cards[0].id },
      ],
    };

    expect(productApplicationsContentSchema.safeParse(oneCard).success).toBe(true);
    expect(productApplicationsContentSchema.safeParse(twelveCards).success).toBe(true);
    expect(productApplicationsContentSchema.safeParse({ ...twelveCards, cards: [...twelveCards.cards, { ...twelveCards.cards[0], id: "thirteen" }] }).success).toBe(false);
    expect(productApplicationsContentSchema.safeParse(duplicate).success).toBe(false);
  });

  it("rejects unsafe links, remote media, and out-of-range appearance values", () => {
    const unsafe = structuredClone(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);
    unsafe.cards[0].href = "javascript:alert(1)";
    unsafe.cards[0].image = "https://competitor.example/image.png";
    unsafe.appearance.hoverScale = 2;

    expect(productApplicationsContentSchema.safeParse(unsafe).success).toBe(false);
  });

  it("normalizes card order without changing stable IDs or publication state", () => {
    const input = structuredClone(DEFAULT_PRODUCT_APPLICATIONS_CONTENT);
    input.cards = [
      { ...input.cards[2], order: 8, status: "draft" },
      { ...input.cards[0], order: 4 },
      { ...input.cards[1], order: 1 },
    ];

    const normalized = normalizeProductApplicationsContent(input);

    expect(normalized.cards.map((card) => card.id)).toEqual([
      "application-enclosures",
      "application-metal-components",
      "application-cylinders",
    ]);
    expect(normalized.cards.map((card) => card.order)).toEqual([0, 1, 2]);
    expect(normalized.cards[2].status).toBe("draft");
  });

  it("injects one Products Applications node and remains idempotent", () => {
    const document: PageDocument = { schemaVersion: 1, nodes: [] };
    const once = ensureProductApplicationsNode(document);
    const twice = ensureProductApplicationsNode(once);

    expect(once.nodes).toHaveLength(1);
    expect(once.nodes[0]).toMatchObject({
      id: "products-applications",
      type: "PRODUCT_APPLICATIONS",
      placement: "REPLACE_LEGACY",
    });
    expect(twice.nodes).toHaveLength(1);
  });
});
