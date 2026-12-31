import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PRESS_DEFAULT,
  pressRange,
  pressSchema,
  pressSummary,
} from "@/lib/product-detail/press";

describe("Mechanical power press content", () => {
  const { spec, media, faq } = PRESS_DEFAULT;
  it("preserves the seven models, 25 parameters and original slashes", () => {
    expect(spec.models).toEqual([
      "J23-16T",
      "J23-25T",
      "J23-40T",
      "J23-63T",
      "J23-80T",
      "J21-100T",
      "J21-125T",
    ]);
    expect(spec.rows).toHaveLength(25);
    expect(spec.rows.flatMap((row) => row.values)).toHaveLength(175);
    expect(spec.rows[19].values.slice(-2)).toEqual(["/", "/"]);
    expect(spec.rows[2].values.slice(2, 4)).toEqual([100, 100]);
    expect(spec.rows[4].values.slice(2, 4)).toEqual([320, 330]);
    expect(pressSummary(spec, 2)).toBe(
      "400 kN · 650 × 400 mm bed · 100 mm stroke",
    );
    expect(pressSummary(spec, 3)).toBe(
      "630 kN · 710 × 450 mm bed · 100 mm stroke",
    );
    expect([0, 1, 2, 3].map((i) => pressRange(spec, i))).toEqual([
      "160–800",
      "1,000–1,250",
      "60–140",
      "45–110",
    ]);
  });

  it("ships every authorized local image and keeps the original featured order", () => {
    expect(Object.values(media).map((group) => group.length)).toEqual([
      2, 5, 10, 6,
    ]);
    expect(faq).toHaveLength(8);
    expect(media.work.slice(0, 4).map((item) => item.title)).toEqual([
      "Sensor mounting clip",
      "Oil cooler disc",
      "Mounting bracket",
      "Drawn stainless ring",
    ]);
    for (const item of Object.values(media).flat()) {
      expect(item.alt.trim()).not.toBe("");
      expect(existsSync("public" + item.src)).toBe(true);
    }
  });

  it("rejects a missing spec cell, unapproved external image path or substituted model", () => {
    expect(
      pressSchema.safeParse({
        ...PRESS_DEFAULT,
        spec: { ...spec, rows: spec.rows.slice(1) },
      }).success,
    ).toBe(false);
    expect(
      pressSchema.safeParse({
        ...PRESS_DEFAULT,
        spec: { ...spec, models: ["Other", ...spec.models.slice(1)] },
      }).success,
    ).toBe(false);
    expect(
      pressSchema.safeParse({
        ...PRESS_DEFAULT,
        media: {
          ...media,
          hero: [
            { ...media.hero[0], src: "//third-party.test/example.webp" },
            media.hero[1],
          ],
        },
      }).success,
    ).toBe(false);
  });
});
