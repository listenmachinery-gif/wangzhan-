import { qc12yDescription, qc12yModels, QC12Y_NAME, QC12Y_SLUG, QC12Y_TITLE } from "@/lib/product-detail/qc12y";
import { qc11kDescription, qc11kModels, QC11K_NAME, QC11K_SLUG, QC11K_TITLE } from "@/lib/product-detail/qc11k";
import { isFoldingMachine } from "@/lib/product-detail/folding";
import { hydraulicPressBrakeCopy, isHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-copy";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { resolveProductDetailSeo } from "@/lib/product-detail/seo";
import { isShearingProductDetail } from "@/lib/product-detail/shearing-public-content";
import { productPublicUrl } from "@/lib/products/public-product-url";

const SITE_URL = "https://www.zyroncnc.com";
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

function serialize(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function absoluteUrl(value: string) {
  return new URL(value, `${SITE_URL}/`).toString();
}

export function ProductDetailStructuredData({
  content,
  pageName = content.hero.title,
  premiumQc11k = false,
}: {
  content: ProductDetailPageContent;
  pageName?: string;
  premiumQc11k?: boolean;
}) {
  const pageUrl = productPublicUrl(content.slug);
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const seo = resolveProductDetailSeo(content);
  const folding = isFoldingMachine(content.slug);
  const isShearingProduct = isShearingProductDetail(content.slug);
  const brake = isHydraulicPressBrake(content.slug) ? hydraulicPressBrakeCopy[content.slug] : null;
  const table = content.sections["technical-specifications"];
  const modelColumn = table.columns[0]?.key;
  const modelNames = modelColumn ? [...new Set(table.rows.map((row) => row.cells[modelColumn]).filter(Boolean))] : [];

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "ZYRON",
    url: `${SITE_URL}/`,
  };
  const qc11k = premiumQc11k && content.slug === QC11K_SLUG;
  const qc12y = premiumQc11k && content.slug === QC12Y_SLUG;
  const premiumAbout = qc12y
    ? { "@type": "Thing", name: `ZYRON QC12Y ${QC12Y_NAME}`, alternateName: "QC12Y Hydraulic Swing Beam Shearing Machine" }
    : { "@type": "Thing", name: `ZYRON QC11K ${QC11K_NAME}`, alternateName: "QC11K Hydraulic Guillotine Shearing Machine" };
  const webpageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: qc12y ? QC12Y_TITLE : qc11k ? QC11K_TITLE : pageName,
    description: qc12y ? qc12yDescription(qc12yModels(table).length) : qc11k ? qc11kDescription(qc11kModels(table).length) : seo.description,
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: absoluteUrl(content.hero.image),
    },
    publisher: { "@id": ORGANIZATION_ID },
    breadcrumb: { "@id": breadcrumbId },
    about: qc11k || qc12y ? premiumAbout : { "@type": "Thing", name: pageName },
    ...(qc11k || qc12y ? { inLanguage: "en" } : {}),
    ...(brake ? { mainEntity: { "@id": `${pageUrl}#models` } } : {}),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": breadcrumbId,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` },
      ...(isShearingProduct ? [{
        "@type": "ListItem",
        position: 3,
        name: "Shearing Machines",
        item: `${SITE_URL}/products/series/shearing-machines`,
      }] : []),
      ...(brake || folding ? [{ "@type": "ListItem", position: 3, name: "Bending Machines", item: `${SITE_URL}/products/series/bending-machines` }] : []),
      { "@type": "ListItem", position: isShearingProduct || brake || folding ? 4 : 3, name: pageName, item: pageUrl },
    ],
  };

  return <>
    <script data-organization-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(organizationSchema) }} />
    <script data-webpage-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(webpageSchema) }} />
    {folding ? <script data-product-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize({
      "@context": "https://schema.org", "@type": "Product", "@id": `${pageUrl}#product`,
      name: pageName, description: seo.description, url: pageUrl, image: absoluteUrl(content.hero.image),
      brand: { "@type": "Brand", name: "ZYRON" },
    }) }} /> : null}
    {brake ? <script data-model-list-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize({
      "@context": "https://schema.org", "@type": "ItemList", "@id": `${pageUrl}#models`,
      name: `${brake.model} listed press brake models`,
      itemListElement: modelNames.map((name, index) => ({ "@type": "ListItem", position: index + 1, name })),
    }) }} /> : null}
    <script data-breadcrumb-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(breadcrumbSchema) }} />
  </>;
}
