import { describe, expect, it } from "vitest";

import { DEFAULT_NAVIGATION } from "@/lib/navigation/default-navigation";
import { hydrateNewsNavigation } from "@/lib/navigation/news-navigation";

describe("NEWS navigation", () => {
  it("exposes Product Shipment and Machine Expertise under one NEWS group", () => {
    const navigation = hydrateNewsNavigation(DEFAULT_NAVIGATION);
    const news = navigation.primary.find((item) => item.id === "news");

    expect(news).toMatchObject({ kind: "GROUP", label: "NEWS", href: "/news", visible: true });
    expect(news?.children).toEqual([
      expect.objectContaining({ label: "Product Shipment", href: "/news/product-shipment", visible: true }),
      expect.objectContaining({ label: "Machine Expertise", href: "/news/machine-expertise", visible: true }),
    ]);
  });

  it("does not duplicate an existing NEWS group", () => {
    const once = hydrateNewsNavigation(DEFAULT_NAVIGATION);
    const twice = hydrateNewsNavigation(once);
    expect(twice.primary.filter((item) => item.id === "news")).toHaveLength(1);
  });
});
