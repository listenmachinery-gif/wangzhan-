import type { PageDocument } from "@/lib/page-builder/schema";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";
import { CategoryPageRenderer } from "@/components/category-page/CategoryPageRenderer";
import { buildCategoryStructuredData, serializeCategoryStructuredData } from "@/lib/category-page/seo";
import "@/components/category-page/category-page.css";

export function CategoryPageTemplate({ document, context }: { document: PageDocument; context: CategoryPageRenderContext }) {
  const schemas = buildCategoryStructuredData({ category: context.category, products: context.products, document });
  return <main className="categoryPage">{schemas.map((schema, index) => <script key={`${String(schema["@type"])}-${index}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeCategoryStructuredData(schema) }} />)}<CategoryPageRenderer document={document} context={context} /></main>;
}
