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
}: {
  content: ProductDetailPageContent;
  pageName?: string;
}) {
  const pageUrl = productPublicUrl(content.slug);
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const seo = resolveProductDetailSeo(content);
  const isShearingProduct = isShearingProductDetail(content.slug);

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "ZYRON",
    url: `${SITE_URL}/`,
  };
  const webpageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: pageName,
    description: seo.description,
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: absoluteUrl(content.hero.image),
    },
    publisher: { "@id": ORGANIZATION_ID },
    breadcrumb: { "@id": breadcrumbId },
    about: { "@type": "Thing", name: pageName },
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
      { "@type": "ListItem", position: isShearingProduct ? 4 : 3, name: pageName, item: pageUrl },
    ],
  };

  return <>
    <script data-organization-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(organizationSchema) }} />
    <script data-webpage-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(webpageSchema) }} />
    <script data-breadcrumb-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(breadcrumbSchema) }} />
  </>;
}
