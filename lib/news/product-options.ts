import "server-only";

import { db } from "@/lib/db/client";
import { productPublicPath } from "@/lib/products/public-product-url";
import { products as staticProducts } from "@/data/products";

export async function listNewsProductOptions(ids?: string[]) {
  if (ids?.length === 0) return [];
  const products = await db.product.findMany({
    where: {
      id: ids ? { in: ids } : undefined,
      status: "PUBLISHED",
      publishedAt: { not: null },
      category: { status: "PUBLISHED", publishedAt: { not: null } },
    },
    select: { id: true, name: true, slug: true, summary: true, sections: { where: { type: "HERO", visible: true }, select: { content: true }, take: 1 } },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
  return products.map(({ id, name, slug, summary, sections }) => {
    const hero = sections[0]?.content as { images?: { desktop?: unknown }; image?: unknown; imagePath?: unknown } | undefined;
    const src = hero?.images?.desktop ?? hero?.image ?? hero?.imagePath ?? staticProducts.find((product) => product.id === slug)?.image;
    const image = typeof src === "string" && /^\/(?![\/\\])/.test(src) ? src : undefined;
    return { id, name, href: productPublicPath(slug), description: summary ?? undefined, image };
  });
}
