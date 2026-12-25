import { describe, expect, it } from "vitest";
import { defaultComparison, dimensionText, qc11kCsv, qc11kFaq, qc11kModels, quoteRequirement } from "@/lib/product-detail/qc11k";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";

const rows = [
  { id: "a", cells: { cutting_thickness: "10", cutting_length: "4000", backgauge_stroke: "750", main_power: "15", angle_range: "1-3 deg", overall_length: "4650", overall_width: "2100", overall_height: "2000" } },
  { id: "b", cells: { cutting_thickness: "12", cutting_length: "4000", backgauge_stroke: "1000", main_power: "18.5", angle_range: "1-3 deg", overall_length: "4850", overall_width: "1830", overall_height: "2390" } },
  { id: "c", cells: { cutting_thickness: "10", cutting_length: "8000", backgauge_stroke: "750", main_power: "15", angle_range: "1-3 deg", overall_length: "8600", overall_width: "2100", overall_height: "2300" } },
  { id: "d", cells: { cutting_thickness: "40", cutting_length: "2500", backgauge_stroke: "1000", main_power: "37", angle_range: "1-3.5 deg", overall_length: "3440", overall_width: "2000", overall_height: "3000" } },
];

const spec: ProductDetailPageContent["sections"]["technical-specifications"] = { eyebrow: "Specs", title: "Specs", description: "", columns: [], note: "", rows };

describe("QC11K published specifications", () => {
  it("uses the confirmed 8,600 mm in both the display and CSV", () => {
    const models = qc11kModels(spec);
    expect(dimensionText(models.find((model) => model.key === "10x8000")!)).toBe("8,600 × 2,100 × 2,300");
    expect(qc11kCsv(models)).toContain('"8600 × 2100 × 2300"');
    expect(qc11kCsv(models)).not.toContain("To be confirmed");
  });
  it("protects the distinct thickness and length pairs and compares like lengths", () => {
    const models = qc11kModels(spec);
    expect(models.some(({ key }) => key === "40x10000")).toBe(false);
    expect(defaultComparison(models, models.find((model) => model.key === "12x4000")!)).toEqual(["10x4000", "12x4000"]);
    expect(qc11kFaq(models)[1].description).toContain("1,000 mm");
  });
  it("suppresses impossible dimensions without changing their source record", () => {
    const disputed = { ...rows[2], cells: { ...rows[2].cells, overall_length: "6800" } };
    expect(qc11kModels({ ...spec, rows: [disputed] })[0].dimensions).toBeNull();
    expect(disputed.cells.overall_length).toBe("6800");
  });
  it("keeps a generic inquiry unchanged and appends only explicitly selected context", () => {
    const message = "Please retain  two spaces.\n";
    expect(quoteRequirement(message, null, [])).toBe(message);
    expect(quoteRequirement(message, "12 × 4000", ["ELGO P40 control"])).toBe(`Model for review: QC11K 12 × 4000 mm\nOptions for compatibility review: ELGO P40 control\n\n${message}`);
    expect(quoteRequirement(message, null, [], { thickness: 40, length: 10000 })).toContain("Capacity review requested: 40 mm plate over a 10,000 mm cut");
  });
});
