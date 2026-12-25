import { readFileSync } from "node:fs";
import { z } from "zod";

import { pageDocumentSchema } from "@/lib/page-builder/schema";
import { isHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-copy";
import { preparePressBrakeIconUpdate } from "@/lib/product-detail/press-brake-icon-rollout";
import { productDetailPublicationIssues } from "@/lib/product-detail/publishing";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";

const [snapshotFile, wc67kToolingImage] = process.argv.slice(2);
if (!snapshotFile || (wc67kToolingImage && !/^\/api\/media\/[a-z0-9_-]+$/i.test(wc67kToolingImage))) {
  throw new Error("Usage: tsx scripts/prepare-press-brake-icon-update.ts <cms-snapshot.json> [verified-tooling-media-path]");
}
const rows = z.array(z.object({
  id: z.string(), slug: z.string(), name: z.string(), status: z.string(), version: z.number().int(),
  publishedVersion: z.number().int().nullable(), publishedContent: z.unknown(),
})).parse(JSON.parse(readFileSync(snapshotFile, "utf8")));
const updates = rows.flatMap((row) => {
  const productSlug = row.slug.startsWith("product-") ? row.slug.slice("product-".length) : "";
  if (!isHydraulicPressBrake(productSlug)) return [];
  if (row.status !== "PUBLISHED" || row.version !== row.publishedVersion) {
    throw new Error(`Pending edits on ${row.slug}. The preparation will not overwrite them.`);
  }
  const document = pageDocumentSchema.parse(row.publishedContent);
  const updated = {
    ...document,
    nodes: document.nodes.map((node) => node.type === "PRODUCT_DETAIL_PAGE"
      ? { ...node, content: preparePressBrakeIconUpdate(productDetailPageContentSchema.parse(node.content), wc67kToolingImage) }
      : node),
  };
  const issues = productDetailPublicationIssues(updated, row.slug);
  if (issues.length) throw new Error(`${row.slug}: ${issues.join(" ")}`);
  return [{ id: row.id, slug: row.slug, name: row.name, version: row.version, document: updated }];
});
if (updates.length !== 3 || new Set(updates.map((row) => row.slug)).size !== 3) throw new Error("Expected three published hydraulic press brake detail records.");
console.log(JSON.stringify({ pages: updates }, null, 2));
