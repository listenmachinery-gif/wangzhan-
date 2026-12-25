import Link from "next/link";
import type { PageDocument } from "@/lib/page-builder/schema";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";
import { CategoryPageRenderer } from "@/components/category-page/CategoryPageRenderer";
import { buildCategoryStructuredData, serializeCategoryStructuredData } from "@/lib/category-page/seo";
import "@/components/category-page/category-page.css";

export function CategoryPageTemplate({ document, context }: { document: PageDocument; context: CategoryPageRenderContext }) {
  const schemas = buildCategoryStructuredData({ category: context.category, products: context.products, document });
  return <main className="categoryPage">{schemas.map((schema, index) => <script key={`${String(schema["@type"])}-${index}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeCategoryStructuredData(schema) }} />)}{context.category.slug === "bending-machines" ? <nav aria-label="Breadcrumb" className="border-b border-[#E1E5E8] bg-white px-5 py-3 text-sm text-[#59616A] sm:px-8">
    <ol className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2">
      <li><Link className="hover:text-[#5F9500]" href="/">Home</Link></li><li aria-hidden="true">/</li>
      <li><Link className="hover:text-[#5F9500]" href="/products">Products</Link></li><li aria-hidden="true">/</li>
      <li aria-current="page" className="font-semibold text-[#343A43]">Bending Machines</li>
    </ol>
  </nav> : null}<CategoryPageRenderer document={document} context={context} /></main>;
}
