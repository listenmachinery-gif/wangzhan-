import { describe, expect, it } from "vitest";
import { TR_DEFAULT, trContentSchema, trFits, trValues } from "@/lib/product-detail/tr";

describe("Two-Roll V3 product data", () => {
  it.each([
    [[0.8, 90, 50], ["light-500"]],
    [[3.5, 600, 1500], ["heavy-1500"]],
    [[1.5, 250, 800], ["light-1000", "light-1500", "heavy-1000", "heavy-1500"]],
    [[1.5, 100, 1500], []],
  ])("checks inclusive bounds against one configuration at a time: %j", (size, matches) => {
    expect(TR_DEFAULT.spec.filter(model => trFits(model, size)).map(model => model.id)).toEqual(matches);
  });

  it("keeps separate power fields and leaves unlisted installations empty", () => {
    expect(TR_DEFAULT.spec.filter(model => !model.installation).map(model => model.id)).toEqual(["light-1500", "heavy-500"]);
    expect(trValues(TR_DEFAULT.spec[2])[3]).toBe("6 kW");
    expect(TR_DEFAULT.spec[2].installation?.totalMotorKW).toBe(4);
    expect(TR_DEFAULT.spec[2].installation?.overall).toEqual([2480, 990, 1200]);
  });

  it("validates the fixed prototype media and model counts", () => {
    expect(Object.values(TR_DEFAULT.media).map(group => group.length)).toEqual([2, 5, 10, 6]);
    expect(TR_DEFAULT.faq).toHaveLength(8);
    expect(trContentSchema.safeParse({ ...TR_DEFAULT, spec: [...TR_DEFAULT.spec].reverse() }).success).toBe(false);
  });
});
