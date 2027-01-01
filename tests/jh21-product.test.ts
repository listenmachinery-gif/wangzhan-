import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JH21_DEFAULT, JH21_SPEC, jh21Comparison, jh21Csv, jh21Matches, jh21Name, jh21Range, jh21Schema } from "@/lib/product-detail/jh21";

describe("JH21 original product data", () => {
  it("keeps 11 model pairs, 26 specifications per variant and the full CSV", () => {
    expect(JH21_SPEC.headers).toHaveLength(28);
    expect(JH21_SPEC.rows).toHaveLength(22);
    expect(JH21_SPEC.groups.flatMap(group => group.indices)).toEqual(Array.from({ length: 26 }, (_, i) => i + 2));
    expect(JH21_SPEC.rows.map(row => row[1])).toEqual(Array.from({ length: 22 }, (_, i) => i % 2 ? "S" : "H"));
    expect(JH21_SPEC.rows.every(row => row.length === 28)).toBe(true);
    expect(jh21Csv(JH21_SPEC).split("\r\n")).toHaveLength(23);
    expect([2, 4, 5, 7].map(index => jh21Range(JH21_SPEC, index))).toEqual(["250–4,000", "50–250", "30–125", "250–585"]);
  });

  it("uses force, width and depth together and preserves the four H/S differences", () => {
    const fits = JH21_SPEC.rows.filter(row => jh21Matches(row, [600, 930, 520]));
    expect(fits).toHaveLength(18);
    expect(jh21Name(fits[0])).toBe("JH21-60 H");
    expect(JH21_SPEC.rows.some(row => jh21Matches(row, [4001, 0, 0]))).toBe(false);
    expect(jh21Comparison(JH21_SPEC, 4, 5, true).map(r => [r.left, r.right])).toEqual([[80, 140], [90, 70], ["60–110", "45–85"], [330, 300]]);
    for (let i = 0; i < 22; i += 2) {
      expect(jh21Comparison(JH21_SPEC, i, i + 1, false)).toHaveLength(26);
      expect(jh21Comparison(JH21_SPEC, i, i + 1, true)).toHaveLength(4);
    }
  });

  it("ships 28 original local images, and disallows arbitrary external media and obsolete names", () => {
    const media = JH21_DEFAULT.media;
    expect(Object.values(media).map(group => group.length)).toEqual([2, 6, 14, 6]);
    for (const item of Object.values(media).flat()) {
      expect(item.alt).not.toBe("");
      expect(existsSync("public" + item.src)).toBe(true);
    }
    expect(jh21Schema.safeParse({ ...JH21_DEFAULT, copy: { ...JH21_DEFAULT.copy, heading: "Pneumatic Punch Press" } }).success).toBe(false);
    expect(jh21Schema.safeParse({ ...JH21_DEFAULT, media: { ...media, hero: [{ ...media.hero[0], src: "//example.test/image.webp" }, media.hero[1]] } }).success).toBe(false);
  });
});
