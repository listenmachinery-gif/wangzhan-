import { describe, expect, it } from "vitest";

import type { PageDocument } from "@/lib/page-builder/schema";
import { planProductDetailDrafts } from "@/lib/product-detail/migration-plan";
import { createProductDetailDraft, productDetailDocument } from "@/lib/product-detail/migration";

const legacy: PageDocument = { schemaVersion: 1, renderMode: "AUGMENT_LEGACY", nodes: [] };
const unified = productDetailDocument(createProductDetailDraft({
  productId: "p3", slug: "three", name: "Three", summary: "Summary three.", description: null, categoryName: "Machines",
  image: "/products/three.png", imageAlt: "Three", modules: [], legacy: { highlights: [], specs: [], applications: [], options: [] },
}));

describe("product detail migration planning", () => {
  it("creates missing drafts, versions legacy drafts, and preserves every manually edited unified page", () => {
    const plan = planProductDetailDrafts(
      [{ id: "p1", slug: "one" }, { id: "p2", slug: "two" }, { id: "p3", slug: "three" }],
      [{ id: "page-2", slug: "product-two", version: 4, draft: legacy }, { id: "page-3", slug: "product-three", version: 7, draft: unified }],
    );

    expect(plan.create.map((item) => item.productId)).toEqual(["p1"]);
    expect(plan.update).toEqual([{ productId: "p2", productSlug: "two", pageId: "page-2", pageSlug: "product-two", version: 4 }]);
    expect(plan.preserve).toEqual([{ productId: "p3", productSlug: "three", pageId: "page-3", pageSlug: "product-three", version: 7 }]);
  });

  it("is idempotent after generated drafts exist", () => {
    const plan = planProductDetailDrafts([{ id: "p3", slug: "three" }], [{ id: "page-3", slug: "product-three", version: 8, draft: unified }]);
    expect(plan.create).toHaveLength(0);
    expect(plan.update).toHaveLength(0);
    expect(plan.preserve).toHaveLength(1);
  });

  it("never refreshes the draft of an already published unified page", () => {
    const plan = planProductDetailDrafts(
      [{ id: "p3", slug: "three" }],
      [{ id: "page-3", slug: "product-three", version: 9, draft: unified, published: true }],
      { refreshNeedsReview: true },
    );
    expect(plan.update).toHaveLength(0);
    expect(plan.preserve).toHaveLength(1);
  });
});
