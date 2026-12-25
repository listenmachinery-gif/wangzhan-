import { parseCategoryFaqContent } from "@/lib/category-page/shearing-faq";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";
import type { PageDocument } from "@/lib/page-builder/schema";
import { productPublicUrl } from "@/lib/products/public-product-url";

type JsonLd = Record<string, unknown>;

const siteUrl = "https://www.zyroncnc.com";

export function buildCategoryStructuredData({ category, products, document }: { category: CategoryPageCategory; products: CategoryPageProduct[]; document: PageDocument }): JsonLd[] {
  const categoryUrl = `${siteUrl}/products/series/${category.slug}`;
  const itemList: JsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${category.name} product list`,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: product.name,
      url: productPublicUrl(product.slug),
    })),
  };
  const schemas: JsonLd[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Products", item: `${siteUrl}/products` },
        { "@type": "ListItem", position: 3, name: category.slug === "bending-machines" ? "Bending Machines" : category.name, item: categoryUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: category.name,
      description: category.description || category.summary || undefined,
      url: categoryUrl,
      mainEntity: itemList,
    },
    itemList,
  ];

  const faqNode = document.nodes.find((node) => node.type === "CATEGORY_FAQ" && node.style?.visible !== false);
  const parsedFaq = faqNode ? parseCategoryFaqContent(faqNode.content) : null;
  const faqItems = parsedFaq?.success && parsedFaq.data.enabled
    ? parsedFaq.data.categories
      .filter((category) => category.enabled)
      .flatMap((category) => category.items.filter((item) => item.enabled))
    : [];
  if (faqItems.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }
  return schemas;
}

export function serializeCategoryStructuredData(schema: JsonLd) {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}
