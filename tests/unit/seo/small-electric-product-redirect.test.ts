import { describe, expect, it } from "vitest";

import nextConfig from "../../../next.config";

describe("small electric product URL migration", () => {
  it("permanently redirects the old URL directly to the new URL without a reverse redirect", async () => {
    const redirects = await nextConfig.redirects?.();
    expect(redirects).toEqual(expect.arrayContaining([{
      source: "/products/compact-electric-shearing-machine",
      destination: "/products/small-electric-shearing-machine",
      permanent: true,
    }]));
    expect(redirects).not.toEqual(expect.arrayContaining([expect.objectContaining({
      source: "/products/small-electric-shearing-machine",
      destination: "/products/compact-electric-shearing-machine",
    })]));
  });
});
