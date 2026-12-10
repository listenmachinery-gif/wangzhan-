import { describe, expect, it } from "vitest";

import nextConfig from "../../../next.config";

describe("Next image delivery configuration", () => {
  it("serves site images directly when the hosted image optimizer is unavailable", () => {
    expect(nextConfig.images?.unoptimized).toBe(true);
  });
});
