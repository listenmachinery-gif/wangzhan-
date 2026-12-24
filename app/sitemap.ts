import type { MetadataRoute } from "next";
import { getCategoryHref } from "@/data/products";
import { listPublishedCategories } from "@/lib/repositories/category-repository";
import { listNoindexSeoPaths } from "@/lib/repositories/seo-repository";
import { listPublishedShippingHighlights } from "@/lib/repositories/shipping-highlight-repository";
import { listApplicationSitemapRecords } from "@/lib/applications/public-repository";
import { productPublicUrl } from "@/lib/products/public-product-url";
import { listNewsSitemapRecords } from "@/lib/news/repository";

export const dynamic = "force-dynamic";

const siteUrl = "https://www.zyroncnc.com";

const staticRoutes = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/products", changeFrequency: "weekly", priority: 0.9 },
  { path: "/factory", changeFrequency: "monthly", priority: 0.7 },
  { path: "/cases", changeFrequency: "monthly", priority: 0.7 },
  { path: "/news", changeFrequency: "monthly", priority: 0.7 },
  { path: "/news/product-shipment", changeFrequency: "weekly", priority: 0.7 },
  { path: "/news/machine-expertise", changeFrequency: "weekly", priority: 0.7 },
  { path: "/shipping-highlights", changeFrequency: "weekly", priority: 0.75 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const categories = await listPublishedCategories();
  const noindex = await listNoindexSeoPaths();
  const applications = await listApplicationSitemapRecords();
  const newsArticles = await listNewsSitemapRecords();
  const shippingHighlights = [];
  let shippingCursor: string | undefined;
  do {
    const page = await listPublishedShippingHighlights({ limit: 24, cursor: shippingCursor });
    shippingHighlights.push(...page.items);
    shippingCursor = page.nextCursor ?? undefined;
  } while (shippingCursor);

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}${getCategoryHref(category.slug)}`,
      lastModified: category.publishedAt ?? now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...categories.flatMap((category) => category.products.map((product) => ({
      url: productPublicUrl(product.slug),
      lastModified: product.publishedAt ?? now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))),
    ...shippingHighlights.map((highlight) => ({
      url: `${siteUrl}/shipping-highlights/${highlight.slug}`,
      lastModified: highlight.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...newsArticles.map((article) => ({
      url: `${siteUrl}${article.href}`,
      lastModified: article.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...applications.map((application) => ({
      url: `${siteUrl}${application.pathname}`,
      lastModified: application.updatedAt,
      changeFrequency: "monthly" as const,
      priority: application.pathname === "/applications" ? 0.85 : 0.7,
    })),
  ].filter((entry) => !noindex.has(new URL(entry.url).pathname));
}
