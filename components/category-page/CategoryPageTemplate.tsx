import type { PageDocument } from "@/lib/page-builder/schema";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";
import { CategoryPageRenderer } from "@/components/category-page/CategoryPageRenderer";
import "@/components/category-page/category-page.css";

export function CategoryPageTemplate({ document, context }: { document: PageDocument; context: CategoryPageRenderContext }) {
  return <main className="categoryPage"><CategoryPageRenderer document={document} context={context} /></main>;
}
