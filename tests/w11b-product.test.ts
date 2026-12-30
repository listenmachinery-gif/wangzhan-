import { describe, expect, it } from "vitest";
import { W11B_DEFAULT, seriesMetrics, w11bBelow, w11bColumns, w11bMatches } from "@/lib/product-detail/w11b";

describe("W11B technical specifications", () => {
  it.each([
    [[5, 1800], ["6x2000", "8x2000", "10x2000", "12x2000", "16x2000"]],
    [[16, 2000], ["16x2000"]],
    [[17, 1600], []],
    [[5, 2400], []],
  ])("matches thickness and width on the same row: %j", (dims, expected) => {
    expect(W11B_DEFAULT.spec.filter(row => w11bMatches(row, dims)).map(row => row.id)).toEqual(expected);
  });
  it("treats diameter as advisory and does not infer feasibility", () => {
    const m = W11B_DEFAULT.spec[4];
    expect(w11bBelow(m, [5, 1800, 299])).toBe(true);
    expect(w11bBelow(m, [5, 1800, 300])).toBe(false);
    expect(w11bBelow(m, [5, 1800, NaN])).toBe(false);
    expect(w11bMatches(m, [5, 1800, 299])).toBe(true);
  });
  it("retains the original text and variant power ratings", () => {
    expect(w11bColumns).toHaveLength(10);
    expect(W11B_DEFAULT.spec).toHaveLength(10);
    expect(W11B_DEFAULT.spec[0]).toMatchObject({ upper: "127×12", gearbox: "200", dimensions: "2100×600×650" });
    expect(W11B_DEFAULT.spec.slice(5, 7).map(row => row.power)).toEqual([5, 5.5]);
    expect(seriesMetrics(W11B_DEFAULT.spec)).toEqual({ thickness: "16", width: "2,000", power: "3–11" });
    expect(Object.values(W11B_DEFAULT.media).map(group => group.length)).toEqual([2, 5, 10, 6]);
    expect(W11B_DEFAULT.faq).toHaveLength(8);
  });
});
