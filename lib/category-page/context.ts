import type { ProductCategory } from "@/data/products";
import type {
  CategoryPageCategory,
  CategoryPageProduct,
  CategoryShippingHighlight,
} from "@/lib/category-page/types";

export type CategoryPageRenderContext = {
  category: CategoryPageCategory;
  products: CategoryPageProduct[];
  productCategories: ProductCategory[];
  shippingHighlights: CategoryShippingHighlight[];
};

export function getCategoryPageRenderContext(context: CategoryPageRenderContext) {
  return context;
}
