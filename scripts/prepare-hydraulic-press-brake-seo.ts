import { readFileSync } from "node:fs";
import { z } from "zod";

import { bendingSeriesSeo, upgradeHydraulicPressBrakeSeries } from "@/lib/category-page/hydraulic-press-brake-series";
import { categoryPageContentSchemas } from "@/lib/category-page/schemas";
import { pageDocumentSchema } from "@/lib/page-builder/schema";
import { productDetailPublicationIssues } from "@/lib/product-detail/publishing";
import { hydraulicPressBrakeSlugs, upgradeHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-upgrade";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";

const snapshotSchema = z.array(z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  version: z.number().int(),
  publishedVersion: z.number().int().nullable(),
  status: z.string(),
  publishedContent: z.unknown(),
}));
const [snapshotFile, verifiedLinksFile] = process.argv.slice(2);
if (!snapshotFile || !verifiedLinksFile) {
  throw new Error("Usage: tsx scripts/prepare-hydraulic-press-brake-seo.ts <cms-snapshot.json> <verified-links.json>");
}
const rows = snapshotSchema.parse(JSON.parse(readFileSync(snapshotFile, "utf8")));
const links = new Set(z.array(z.string()).parse(JSON.parse(readFileSync(verifiedLinksFile, "utf8"))));
const targetSlugs = [...hydraulicPressBrakeSlugs.map((slug) => `product-${slug}`), "series-bending-machines"];
const targets = targetSlugs.map((slug) => {
  const row = rows.find((record) => record.slug === slug);
  if (row?.status !== "PUBLISHED" || row.version !== row.publishedVersion) {
    throw new Error(`Refusing to replace unpublished changes for ${slug}`);
  }
  return { ...row, document: pageDocumentSchema.parse(row.publishedContent) };
});
const catalogue = new Map(targets.flatMap(({ document }) => {
  const node = document.nodes.find((entry) => entry.type === "PRODUCT_DETAIL_PAGE");
  if (!node) return [];
  const product = productDetailPageContentSchema.parse(node.content);
  return [[product.slug, product] as const];
}));
const updated = targets.map(({ document, id, slug, name, version }) => {
  const result = slug === "series-bending-machines" ? upgradeHydraulicPressBrakeSeries(document, catalogue) : {
    ...document,
    nodes: document.nodes.map((node) => node.type === "PRODUCT_DETAIL_PAGE"
      ? { ...node, content: upgradeHydraulicPressBrake(productDetailPageContentSchema.parse(node.content), catalogue, links) } : node),
  };
  const issues = productDetailPublicationIssues(result, slug);
  if (issues.length) throw new Error(`${slug}: ${issues.join(" ")}`);
  if (slug === "series-bending-machines") {
    for (const node of result.nodes) {
      const schema = categoryPageContentSchemas[node.type as keyof typeof categoryPageContentSchemas];
      schema?.parse(node.content);
    }
  }
  return { id, slug, name, version, document: result };
});
console.log(JSON.stringify({ seriesSeo: bendingSeriesSeo, pages: updated }, null, 2));
