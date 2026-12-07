import type { PageDocument } from "@/lib/page-builder/schema";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";

export function productDetailPublicationIssues(document: PageDocument, pageSlug: string) {
  const productNodes = document.nodes.filter((node) => node.type === "PRODUCT_DETAIL_PAGE");
  if (!productNodes.length) return [];

  const issues: string[] = [];
  if (productNodes.length !== 1 || document.nodes.length !== 1) issues.push("A unified product page must contain exactly one product detail component.");
  if (document.renderMode !== "REPLACE_LEGACY" || productNodes[0]?.placement !== "REPLACE_LEGACY") issues.push("A unified product page must replace the legacy page.");
  if (productNodes[0]?.children?.length) issues.push("The unified product detail component cannot contain nested modules.");

  const parsed = productDetailPageContentSchema.safeParse(productNodes[0]?.content);
  if (!parsed.success) {
    issues.push("Product detail content is incomplete or invalid.");
    return issues;
  }
  if (parsed.data.migrationStatus !== "ready" || parsed.data.reviewNotes.length) issues.push("Product detail migration must be reviewed before publication.");
  if (pageSlug !== `product-${parsed.data.slug}`) issues.push("Product detail slug does not match its page URL.");
  return issues;
}
