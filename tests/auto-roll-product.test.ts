import { describe, expect, it } from "vitest";
import { AUTO_ROLL_DEFAULT, autoRollBelow, autoRollColumns, autoRollMatches, autoRollPair, seriesMetrics } from "@/lib/product-detail/auto-roll";

describe("Fully automatic three-roll product", () => {
  it.each([[8,2000,21],[12,2200,17],[25,2500,2],[30,2200,1],[30,2500,0]])("matches plate %s × %s on a single row", (thickness,width,count) => {
    expect(AUTO_ROLL_DEFAULT.spec.filter(m => autoRollMatches(m,[thickness,width])).length).toBe(count);
  });
  it("retains paired roll diameters and compares only meaningful differences", () => {
    const spec = AUTO_ROLL_DEFAULT.spec;
    const m = spec[2], paired = autoRollPair(spec,m);
    expect(paired.model).toBe("8×2500 Solid");
    expect(autoRollColumns.slice(1).filter(([k]) => m[k] !== paired[k]).map(([k]) => k)).toEqual(["upper","lower","center"]);
    expect(autoRollPair(spec,spec.at(-1)!).model).toBe("25×2200 Hollow");
    expect(autoRollBelow(m,[8,2500,699])).toBe(true);
    expect(autoRollBelow(m,[8,2500,700])).toBe(false);
    expect(autoRollBelow(m,[8,2500,NaN])).toBe(false);
    expect(autoRollMatches(m,[8,2500,699])).toBe(true);
  });
  it("computes capability by width, without combining unrelated maxima", () => {
    expect(seriesMetrics(AUTO_ROLL_DEFAULT.spec)).toEqual({at2200:30,at2500:25,power:"5.5–37",hollow:10,solid:11});
    expect(Object.values(AUTO_ROLL_DEFAULT.media).map(items=>items.length)).toEqual([2,5,10,6]);
    expect(new Set(Object.values(AUTO_ROLL_DEFAULT.media).flat().map(m=>m.filename)).size).toBe(23);
  });
});
