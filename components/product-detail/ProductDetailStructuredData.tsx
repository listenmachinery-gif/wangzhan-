import { WS_SLUG, wsModels } from "@/lib/product-detail/ws-specs";
import { QWS_SLUG, qwsModels } from "@/lib/product-detail/qws-specs";
import { DWS_SLUG, dwsModels } from "@/lib/product-detail/dws-specs";
import { HWS_SLUG, hwsModels } from "@/lib/product-detail/hws-specs";
import { WC67K_SLUG, WC67Y_SLUG, worktableModels } from "@/lib/product-detail/worktable-brake-specs";
import { WE67K_SLUG, we67kModels } from "@/lib/product-detail/we67k";
import { FOOT_SHEAR_SLUG } from "@/lib/product-detail/q11-foot";
import { isPremiumShear } from "@/lib/product-detail/premium-shear-content";
import { ENERGY_SHEAR_SLUG } from "@/lib/product-detail/q11g-energy";
import { QC12Y_SLUG } from "@/lib/product-detail/qc12y";
import { isFoldingMachine } from "@/lib/product-detail/folding";
import { hydraulicPressBrakeCopy, isHydraulicPressBrake } from "@/lib/product-detail/hydraulic-press-brake-copy";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { resolveProductDetailSeo } from "@/lib/product-detail/seo";
import { isShearingProductDetail } from "@/lib/product-detail/shearing-public-content";
import { SMALL_ELECTRIC_PRODUCT_DATA_SLUG, productPublicUrl } from "@/lib/products/public-product-url";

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
  const we67k = premiumQc11k && content.slug === WE67K_SLUG;
  const wc67k = premiumQc11k && content.slug === WC67K_SLUG;
  const wc67y = premiumQc11k && content.slug === WC67Y_SLUG;
  const hws = premiumQc11k && content.slug === HWS_SLUG;
  const dws = premiumQc11k && content.slug === DWS_SLUG;
  const qws = premiumQc11k && content.slug === QWS_SLUG;
  const ws = premiumQc11k && content.slug === WS_SLUG;
  const rangeFolder = qws || ws;
  const modelNames = ws ? wsModels(table).map(({ name }) => name) : qws ? qwsModels(table).map(({ name }) => name) : dws ? dwsModels(table).map(({ name }) => name) : hws ? hwsModels(table).map(({ name }) => name) : wc67k || wc67y ? worktableModels(table, wc67y).map(({ name }) => name) : we67k ? we67kModels(table).map(({ name }) => name) : modelColumn ? [...new Set(table.rows.map((row) => row.cells[modelColumn]).filter(Boolean))] : [];

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "ZYRON",
    url: `${SITE_URL}/`,
  };
  const premium = premiumQc11k && isPremiumShear(content.slug);
  const small = content.slug === SMALL_ELECTRIC_PRODUCT_DATA_SLUG;
  const foot = content.slug === FOOT_SHEAR_SLUG;
  const family = ws ? "WS" : qws ? "QWS" : dws ? "DWS" : hws ? "HWS" : wc67y ? "WC67Y" : wc67k ? "WC67K" : we67k ? "WE67K" : foot ? "Q11" : content.slug === QC12Y_SLUG ? "QC12Y" : (content.slug === ENERGY_SHEAR_SLUG || small) ? "Q11G" : "QC11K";
  const webpageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: premium ? content.seo.title : pageName,
    description: premium ? content.seo.description : seo.description,
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: absoluteUrl(content.hero.image),
    },
    publisher: { "@id": ORGANIZATION_ID },
    breadcrumb: { "@id": breadcrumbId },
    about: rangeFolder ? { "@id": `${pageUrl}#product` } : premium ? { "@type": "Thing", name: dws || hws || small || foot || we67k || wc67k || wc67y ? pageName : `ZYRON ${family} ${pageName}`, alternateName: wc67y ? "ZYRON WC67Y NC Hydraulic Press Brake" : wc67k ? "ZYRON WC67K Torsion Bar Press Brake" : we67k ? "ZYRON WE67K CNC Press Brake" : foot ? "ZYRON Q11 Manual Foot Shear" : small ? "ZYRON Q11G Small Electric Shear" : content.seo.title.replace(/\s*\|\s*ZYRON$/i, "") } : { "@type": "Thing", name: pageName },
    ...(premium ? { inLanguage: "en" } : {}),
    ...(hws || dws || rangeFolder ? { mainEntity: { "@id": `${pageUrl}#product` }, mentions: { "@id": `${pageUrl}#models` } } : {}),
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
      name: pageName, description: hws || dws || rangeFolder ? content.seo.description : seo.description, url: pageUrl, image: rangeFolder
        ? [...new Set([content.hero.image, content.hero.hideSecondaryView ? "" : content.sections.overview.image.src].filter(Boolean))].map(absoluteUrl)
        : absoluteUrl(content.hero.image),
      ...(rangeFolder ? { model: family, alternateName: `ZYRON ${family} ${pageName}`, mainEntityOfPage: { "@id": `${pageUrl}#webpage` } } : {}),
      brand: { "@type": "Brand", name: "ZYRON" },
    }) }} /> : null}
    {brake || hws || dws || rangeFolder ? <script data-model-list-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize({
      "@context": "https://schema.org", "@type": "ItemList", "@id": `${pageUrl}#models`,
      name: ws ? "WS manual sheet metal folder models" : qws ? "QWS pneumatic sheet metal folder models" : dws ? "DWS electric folder models" : hws ? "HWS hydraulic folder models" : `${brake?.model} listed press brake models`,
      ...(hws || dws || rangeFolder ? { numberOfItems: modelNames.length } : {}),
      itemListElement: modelNames.map((name, index) => ({ "@type": "ListItem", position: index + 1, name })),
    }) }} /> : null}
    <script data-breadcrumb-schema type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(breadcrumbSchema) }} />
  </>;
}
