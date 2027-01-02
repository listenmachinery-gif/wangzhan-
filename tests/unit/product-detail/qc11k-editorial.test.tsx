// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PageBuilder } from "@/components/admin/pages/PageBuilder";
import { ProductDetailPageEditor } from "@/components/admin/product-detail/ProductDetailPageEditor";
import { ProductDetailPageTemplate } from "@/components/product-detail/ProductDetailPageTemplate";
import { createProductDetailDraft, productDetailDocument } from "@/lib/product-detail/migration";
import { materializePremiumShear, materializePremiumShearDocument } from "@/lib/product-detail/premium-shear-content";
import { productDetailMetadata, resolvePublishedProductDetail } from "@/lib/product-detail/publication";
import { QC11K_SLUG } from "@/lib/product-detail/qc11k";
import { qc11kUiFields } from "@/lib/product-detail/qc11k-ui";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";

const source = createProductDetailDraft({
  productId: "shear", slug: QC11K_SLUG, name: "Hydraulic Guillotine Shear",
  summary: "Shear.", description: "Shear.", categoryName: "Shearing Machines",
  image: "/machine.webp", imageAlt: "ZYRON", modules: [],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
});
source.migrationStatus = "ready";
source.reviewNotes = [];
const specs = source.sections["technical-specifications"];
const cells = { cutting_thickness: "10", cutting_length: "4000", angle_range: "1–3°", main_power: "15", backgauge_stroke: "750" };
specs.columns = Object.keys(cells).map(key => ({ key, label: key, unit: "" }));
specs.rows = [{ id: "a", cells }, { id: "b", cells: { ...cells, cutting_thickness: "12", main_power: "18.5", backgauge_stroke: "1000" } }];
const page = materializePremiumShear(source);

afterEach(cleanup);

describe("QC11K editable product page", () => {
  it("upgrades both legacy and previously saved premium pages without altering the specification matrix", () => {
    const existing = structuredClone(page);
    delete existing.qc11kUi;
    existing.sections["industry-applications"].items[0].image = "/old.webp";
    for (const input of [source, existing]) {
      const result = productDetailPageContentSchema.parse(materializePremiumShear(input));
      expect(result.sections["technical-specifications"].rows).toEqual(specs.rows);
      expect(result.sections.faq?.items).toHaveLength(8);
      expect(result.sections["industry-applications"].items.map(item => item.image))
        .toEqual(["shipbuilding", "steel-processing", "structural-steel", "heavy-machinery", "tank-fabrication", "transport"]
          .map(name => "/products/qc11k-industries/" + name + ".webp"));
      expect(result.hero.image).toBe(source.hero.image);
      expect(result.qc11kUi).toBeDefined();
      expect(result.seo.description).toContain("Compare 2 ZYRON");
    }
    expect(materializePremiumShear({ ...source, slug: "hydraulic-swing-beam-shear" }).qc11kUi).toBeUndefined();
  });

  it("retains CMS edits after save, reload, metadata generation and public rendering", () => {
    const draft = structuredClone(page);
    draft.hero.title = "My custom shear";
    draft.seo.title = "My title";
    draft.qc11kUi!.allModels = "Browse {count} sizes";
    draft.qc11kUi!.mildText = "My steel";
    draft.sections["industry-applications"].items[0].image = "/replacement.webp";
    draft.sections["industry-applications"].items[0].imageAlt = "Replacement shipyard";
    draft.sections.faq!.items[0].answer = "Edited answer";
    const doc = materializePremiumShearDocument(productDetailDocument(draft));
    const saved = resolvePublishedProductDetail(doc, QC11K_SLUG, source.productId)!;
    expect(saved).toEqual(draft);
    expect(productDetailMetadata(saved, true).title).toEqual({ absolute: "My title" });
    const { container } = render(<ProductDetailPageTemplate content={saved} />);
    expect(screen.getByText("Browse 2 sizes")).toBeInTheDocument();
    expect(screen.getByText("My steel")).toBeInTheDocument();
    expect(decodeURIComponent(screen.getByAltText("Replacement shipyard").getAttribute("src")!)).toContain("/replacement.webp");
    expect(screen.getByText("Edited answer")).toBeInTheDocument();
    expect(container.querySelectorAll("#technical-specifications .qc-spec-table tbody tr")).toHaveLength(2);
    expect(container.querySelectorAll("#industry-applications article")).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: /Transport equipment/ }));
    expect(decodeURIComponent(container.querySelector("#industry-applications img")!.getAttribute("src")!)).toContain("/products/qc11k-industries/transport.webp");
  });

  it("exposes every UI label within its editor tab", () => {
    render(<ProductDetailPageEditor content={page} onChange={vi.fn()} />);
    const found = new Set<string>();
    for (const tab of screen.getAllByRole("tab")) {
      fireEvent.click(tab);
      const panel = within(screen.getByRole("tabpanel"));
      for (const [, label] of Object.values(qc11kUiFields)) {
        if (panel.queryAllByLabelText(label).length) found.add(label);
      }
    }
    expect([...found].sort()).toEqual(Object.values(qc11kUiFields).map(([, label]) => label).sort());
  });

  it("allows clearing and retyping a title with spaces without unmounting the editor", async () => {
    const persist = vi.fn().mockResolvedValue({ version: 2 });
    render(<PageBuilder page={{ id: "p1", name: "QC11K", slug: "product-" + QC11K_SLUG,
      status: "DRAFT", version: 1, document: productDetailDocument(page) }} canPublish onPersist={persist} />);
    const input = screen.getByLabelText("Banner 主标题");
    fireEvent.change(input, { target: { value: "" } });
    expect(input).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "保存草稿" }));
    expect(persist).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "New " } });
    expect(input).toHaveValue("New ");
    fireEvent.change(input, { target: { value: "New shear" } });
    fireEvent.click(screen.getByRole("button", { name: "保存草稿" }));
    await waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
    expect(persist.mock.calls[0][0].document.nodes[0].content.hero.title).toBe("New shear");
  });
});
