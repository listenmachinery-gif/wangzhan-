import { describe, expect, it } from "vitest";

import { DEFAULT_SMART_FINDER_DOCUMENT, smartFinderDocumentSchema } from "@/lib/machine-finder/smart-config";

describe("Smart Machine Finder default document", () => {
  it("contains the required eight dimensions and 63 options", () => {
    const parsed = smartFinderDocumentSchema.parse(DEFAULT_SMART_FINDER_DOCUMENT);

    expect(parsed.dimensions).toHaveLength(8);
    expect(parsed.dimensions.reduce((total, dimension) => total + dimension.options.length, 0)).toBe(63);
    expect(parsed.dimensions.map((dimension) => dimension.key)).toEqual([
      "machine-type",
      "processing-method",
      "material",
      "finished-product",
      "industry",
      "technical-requirements",
      "production-scale",
      "production-goals",
    ]);
  });

  it("ships without model or specification wording", () => {
    const copy = JSON.stringify(DEFAULT_SMART_FINDER_DOCUMENT);
    expect(copy).not.toMatch(/model|specification|型号|参数/i);
  });
});
