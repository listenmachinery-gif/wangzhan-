import type { Metadata } from "next";

import {
  type ProductExplorerViewCategory,
} from "@/components/products/ProductExplorer";
import { ProductsMachineFinderExperience } from "@/components/products/ProductsMachineFinderExperience";
import { FeaturedMachines } from "@/components/products/FeaturedMachines";
import { ProductApplications } from "@/components/products/ProductApplications";
import { ProductionSolutions } from "@/components/products/ProductionSolutions";
import { EngineeringSupport } from "@/components/products/EngineeringSupport";
import { ProductInquiry } from "@/components/products/ProductInquiry";
import { elementTypographyOverrides } from "@/components/page-builder/PageRenderer";
import { ManagedPageSections } from "@/components/site/ManagedPageSections";
import {
  DEFAULT_PRODUCT_EXPLORER_CONTENT,
  productExplorerContentSchema,
  resolveProductExplorerCard,
  resolveProductExplorerCardLayout,
  resolveProductExplorerData,
} from "@/lib/product-explorer/config";
import { listPublishedCategories } from "@/lib/repositories/category-repository";
import { getPublishedPageBySlug } from "@/lib/repositories/page-repository";
import { buildPublicCatalogueView } from "@/lib/repositories/public-catalogue-view";
import { overlayPublishedSeo } from "@/lib/repositories/seo-repository";
import { buildProductSelectionIndex } from "@/lib/product-selection/config";
import type { MachineFinderItem, MachineSelectionField } from "@/lib/machine-finder/types";
import { machineCapabilityEnvelopeSchema, machineSelectionFieldOptionsSchema } from "@/lib/machine-finder/config";
import { getPublishedMachineFinderData } from "@/lib/repositories/machine-finder-repository";
import { applyProductCardOverrideToMachineFinderItem } from "@/lib/machine-finder/card-presentation";
import {
  DEFAULT_FEATURED_MACHINES_CONTENT,
  featuredMachinesContentSchema,
  type FeaturedMachineProductSource,
} from "@/lib/featured-machines/config";
import {
  DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
  productApplicationsContentSchema,
} from "@/lib/product-applications/config";
import {
  DEFAULT_PRODUCTION_SOLUTIONS_CONTENT,
  productionSolutionsContentSchema,
} from "@/lib/production-solutions/config";
import {
  DEFAULT_ENGINEERING_SUPPORT_CONTENT,
  engineeringSupportContentSchema,
} from "@/lib/engineering-support/config";
import {
  DEFAULT_PRODUCT_INQUIRY_CONTENT,
  productInquiryContentSchema,
} from "@/lib/product-inquiry/config";
import { productPublicUrl } from "@/lib/products/public-product-url";

export const dynamic = "force-dynamic";

const fallbackMetadata: Metadata = {
  title: "Industrial Machinery & Sheet Metal Fabrication Equipment | ZYRON",
  description:
    "Explore ZYRON shearing machines, press brakes, laser cutting machines, plate rolling equipment, hydraulic presses, duct machinery, and industrial shredders.",
  alternates: { canonical: "/products" },
};

export function generateMetadata() {
  return overlayPublishedSeo("/products", fallbackMetadata);
}

function safeJsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default async function ProductsPage() {
  const [publishedCategories, publishedPage, finderData] = await Promise.all([
    listPublishedCategories(),
    getPublishedPageBySlug("products"),
    getPublishedMachineFinderData(),
  ]);
  const explorerNode = publishedPage?.nodes.find((node) => node.type === "PRODUCT_EXPLORER");
  const featuredNode = publishedPage?.nodes.find((node) => node.type === "FEATURED_MACHINES");
  const applicationsNode = publishedPage?.nodes.find((node) => node.type === "PRODUCT_APPLICATIONS");
  const productionSolutionsNode = publishedPage?.nodes.find((node) => node.type === "PRODUCT_PRODUCTION_SOLUTIONS");
  const engineeringSupportNode = publishedPage?.nodes.find((node) => node.type === "PRODUCT_ENGINEERING_SUPPORT");
  const productInquiryNode = publishedPage?.nodes.find((node) => node.type === "PRODUCT_INQUIRY");
  const parsedContent = productExplorerContentSchema.safeParse(explorerNode?.content);
  const content = parsedContent.success ? parsedContent.data : DEFAULT_PRODUCT_EXPLORER_CONTENT;
  const parsedFeaturedContent = featuredMachinesContentSchema.safeParse(featuredNode?.content);
  const featuredContent = parsedFeaturedContent.success ? parsedFeaturedContent.data : DEFAULT_FEATURED_MACHINES_CONTENT;
  const parsedApplicationsContent = productApplicationsContentSchema.safeParse(applicationsNode?.content);
  const applicationsContent = parsedApplicationsContent.success ? parsedApplicationsContent.data : DEFAULT_PRODUCT_APPLICATIONS_CONTENT;
  const parsedProductionSolutionsContent = productionSolutionsContentSchema.safeParse(productionSolutionsNode?.content);
  const productionSolutionsContent = parsedProductionSolutionsContent.success ? parsedProductionSolutionsContent.data : DEFAULT_PRODUCTION_SOLUTIONS_CONTENT;
  const parsedEngineeringSupportContent = engineeringSupportContentSchema.safeParse(engineeringSupportNode?.content);
  const engineeringSupportContent = parsedEngineeringSupportContent.success ? parsedEngineeringSupportContent.data : DEFAULT_ENGINEERING_SUPPORT_CONTENT;
  const parsedProductInquiryContent = productInquiryContentSchema.safeParse(productInquiryNode?.content);
  const productInquiryContent = parsedProductInquiryContent.success ? parsedProductInquiryContent.data : DEFAULT_PRODUCT_INQUIRY_CONTENT;
  const resolved = resolveProductExplorerData(content, publishedCategories);
  const { categories: publicCategories, products: publicProducts } = buildPublicCatalogueView(publishedCategories);
  const selectionIndex = buildProductSelectionIndex(publishedCategories, publicProducts);
  const publicProductBySlug = new Map(publicProducts.map((product) => [product.id, product]));
  const featuredProducts: FeaturedMachineProductSource[] = publishedCategories.flatMap((category) =>
    category.products.flatMap((product) => {
      const publicProduct = publicProductBySlug.get(product.slug);
      if (!publicProduct) return [];
      return [{
        id: product.id,
        slug: product.slug,
        name: product.name,
        summary: product.summary,
        image: publicProduct.image,
        imageAlt: product.name,
        published: true,
      }];
    }),
  );
  const categoryKeyBySlug = new Map(resolved.flatMap((slot) => slot.databaseCategory ? [[slot.databaseCategory.slug, slot.key] as const] : []));

  const categories: ProductExplorerViewCategory[] = resolved.map((slot) => {
    const databaseCategory = slot.databaseCategory;
    const publicCategory = databaseCategory
      ? publicCategories.find((category) => category.id === databaseCategory.slug)
      : null;
    const sourceProducts = publicCategory
      ? publicProducts
          .filter((product) => product.categoryId === publicCategory.id)
          .map((product) => resolveProductExplorerCard({
            id: slot.products.find((candidate) => candidate.slug === product.id)?.id ?? product.id,
            slug: product.id,
            name: product.name,
            summary: product.tagline,
            image: product.image,
          }, content.productCardOverrides))
      : [];
    const products = resolveProductExplorerCardLayout(slot.key, sourceProducts, content.productCardLayouts);
    return {
      ...slot,
      categoryName: databaseCategory?.name ?? slot.fullSeriesName,
      categoryHref: databaseCategory ? `/products/series/${databaseCategory.slug}` : slot.seriesHref,
      products,
    };
  });

  const finderItems: MachineFinderItem[] = selectionIndex.flatMap((item) => {
    const categoryKey = categoryKeyBySlug.get(item.categorySlug);
    if (!categoryKey) return [];
    const publishedFinderConfig = item.finderConfig?.enabled && item.finderConfig.status === "PUBLISHED" ? item.finderConfig : null;
    const selectionFields: MachineSelectionField[] = publishedFinderConfig?.fields.map((field) => {
      const parsedOptions = machineSelectionFieldOptionsSchema.safeParse(field.options);
      return {
        id: field.id,
        key: field.key,
        label: field.label,
        type: field.type === "SELECT" || field.type === "NUMBER" ? field.type : "TEXT",
        unit: field.unit,
        required: field.required,
        options: parsedOptions.success ? parsedOptions.data : [],
        placeholder: field.placeholder,
        position: field.position,
      };
    }) ?? [];
    return [applyProductCardOverrideToMachineFinderItem({
      id: item.id,
      slug: item.slug,
      name: publishedFinderConfig?.title || item.name,
      summary: publishedFinderConfig?.description || item.summary,
      categoryKey,
      categorySlug: item.categorySlug,
      categoryName: item.categoryName,
      image: publishedFinderConfig?.imagePath || item.image,
      imageAlt: item.imageAlt,
      position: item.position,
      aliases: finderData.aliases.filter((alias) => alias.targetType === "PRODUCT" && alias.targetId === item.id).map((alias) => alias.alias),
      selectionFields,
      models: item.models.map((model, index) => ({
        id: model.id,
        productId: item.id,
        productSlug: item.slug,
        productName: item.name,
        name: model.name,
        sku: model.sku,
        priority: index,
        active: true,
        envelopes: (model.capabilityEnvelopes ?? []).flatMap((envelope) => {
          const parsed = machineCapabilityEnvelopeSchema.safeParse(envelope);
          return parsed.success ? [parsed.data] : [];
        }),
      })),
    }, content.productCardOverrides)];
  });

  const itemList = categories.flatMap((category) => category.products).map((product, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: product.name,
    url: productPublicUrl(product.slug),
  }));
  const explorerTypography = explorerNode
    ? elementTypographyOverrides([explorerNode])
    : "";

  return (
    <main>
      <script
        type="application/ld+json"
        data-products-breadcrumb-schema
        dangerouslySetInnerHTML={{ __html: safeJsonLd({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://www.zyroncnc.com/" },
            { "@type": "ListItem", position: 2, name: "Products", item: "https://www.zyroncnc.com/products" },
          ],
        }) }}
      />
      <script
        type="application/ld+json"
        data-products-item-list-schema
        dangerouslySetInnerHTML={{ __html: safeJsonLd({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "ZYRON Industrial Machinery",
          itemListElement: itemList,
        }) }}
      />
      <ManagedPageSections slug="products" placement="BEFORE_LEGACY" />
      {explorerTypography ? <style>{explorerTypography}</style> : null}
      <ProductsMachineFinderExperience
        content={content}
        categories={categories}
        items={finderItems}
        finderContent={finderData.content}
        nodeId={explorerNode?.id ?? "products-explorer-default"}
      />
      <FeaturedMachines content={featuredContent} products={featuredProducts} />
      <ProductApplications content={applicationsContent} />
      <ProductionSolutions content={productionSolutionsContent} />
      <EngineeringSupport content={engineeringSupportContent} />
      <ProductInquiry content={productInquiryContent} />
      <ManagedPageSections slug="products" placement="AFTER_LEGACY" />
    </main>
  );
}
