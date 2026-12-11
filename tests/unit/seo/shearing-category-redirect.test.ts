import { describe, expect, it } from "vitest";

import { exchangeTableFiberLaserCuttingMachinePage } from "@/data/exchange-table-fiber-laser-cutting-machine-page";
import nextConfig from "../../../next.config";

describe("legacy shearing category URL", () => {
  it("permanently redirects only the exact legacy path to the canonical series page", async () => {
    const redirects = await nextConfig.redirects?.();
    const matching = redirects?.filter(
      (redirect) => redirect.source === "/categories/shearing-machines",
    );

    expect(matching).toEqual([
      {
        source: "/categories/shearing-machines",
        destination: "/products/series/shearing-machines",
        permanent: true,
      },
    ]);
  });

  it("uses the canonical series URL in page-content internal links", () => {
    const hrefs = exchangeTableFiberLaserCuttingMachinePage.internalLinks.map(
      (item) => item.href,
    );

    expect(hrefs).toContain("/products/series/shearing-machines");
    expect(hrefs).not.toContain("/categories/shearing-machines");
  });
});
