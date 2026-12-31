import { describe, expect, it } from "vitest";
import { W12_DEFAULT, seriesMetrics, w12Columns, w12Matches, w12Schema, w12Supports } from "@/lib/product-detail/w12";

describe("W12 product data", () => {
  it.each([
    [10, 2500, "thickness", "W12-10x2500"],
    [10, 2500, "prebend", "W12-12x2500"],
    [8, 3100, "prebend", "W12-10x3000"],
    [8.1, 3100, "prebend", undefined],
    [50, 2050, "thickness", "W12-50x2000"],
    [50, 2051, "thickness", undefined],
  ])("matches %s mm thickness × %s mm width (%s)", (t, w, process, model) => {
    expect(W12_DEFAULT.spec.find(m => w12Matches(m, [t, w], process))?.model).toBe(model);
  });
  it("preserves the original table and derives paired ratings from one model", () => {
    expect(w12Columns).toHaveLength(9);
    expect(W12_DEFAULT.spec).toHaveLength(29);
    expect(W12_DEFAULT.spec.filter(r => r.length === 2050)).toHaveLength(13);
    expect(W12_DEFAULT.spec[0].prebend).toBe(3.5);
    expect(W12_DEFAULT.spec[2].prebend).toBe(6.5);
    expect([2050,2550,3100].map(length => {
      const { thickness, prebend } = seriesMetrics(W12_DEFAULT.spec,length);
      return [thickness,prebend];
    })).toEqual([[50,40],[45,36],[10,8]]);
  });
  it("supports 0, 1, 2 or more ordered items and rejects duplicate IDs", () => {
    const base = W12_DEFAULT;
    const [a,b] = base.media.support;
    const get = (support: typeof base.media.support) => w12Supports({ ...base, media: { ...base.media,support } });
    expect(get([])).toEqual([]);
    expect(get([{...b,enabled:false},a]).map(m=>m.id)).toEqual([a.id]);
    expect(get([b,a]).map(m=>m.id)).toEqual([a.id,b.id]);
    expect(get([a,b,{...a,id:"third",order:3}]).map(m=>m.id)).toEqual(["third",a.id,b.id]);
    expect(w12Supports({ ...base, supports: { ...base.supports,enabled:false } })).toEqual([]);
    expect(w12Schema.safeParse({ ...base, media: { ...base.media,support:[a,a] } }).success).toBe(false);
  });
  it("uses the six original W12 industry images and English ALT text", () => {
    expect(W12_DEFAULT.media.industry.map(item => item.filename)).toEqual([
      "wind-tower-sections.webp", "boiler-shell-fabrication.webp", "storage-tank-farm.webp",
      "shipbuilding-dry-dock.webp", "hydropower-penstock.webp", "excavator-quarry.webp",
    ]);
    for (const item of W12_DEFAULT.media.industry) {
      expect(item.src).toBe("/images/products/w12/industry/" + item.filename);
      expect(item.alt.trim()).not.toBe("");
    }
  });
});
