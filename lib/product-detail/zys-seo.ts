import type { Metadata } from "next";
import { productPublicUrl } from "@/lib/products/public-product-url";
import { isZyt, isZyst, zysArea, zysNumber, zystSharedSpecs, type LaserContent } from "./zys-content";
import { isZytModel, ZYT_SLUG, zytRange, zytSpecs } from "./zyt-schema";
import { ZYS_SLUG } from "./zys-schema";

import { ZYST_SLUG } from "./zyst-schema";

const canonicalFor = (content: LaserContent) => productPublicUrl(isZyt(content) ? ZYT_SLUG : isZyst(content) ? ZYST_SLUG : ZYS_SLUG);
const category = "https://www.zyroncnc.com/products/series/laser-cutting-machines";

export function zysMetadata(content: LaserContent): Metadata {
  const canonical = canonicalFor(content);
  const { title, description, robotsIndex } = content.seo;
  const index = robotsIndex && process.env.VERCEL_ENV !== "preview";
  const images = content.views[0].image ? [{ url: new URL(content.views[0].image, canonical).href, alt: content.views[0].alt, width: content.views[0].width, height: content.views[0].height }] : [];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: { index, follow: index },
    openGraph: { type: "website", title, description, url: canonical, siteName: "ZYRON Heavy Industry", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function zysStructuredData(content: LaserContent) {
  const canonical = canonicalFor(content);
  const family = isZyt(content) ? "ZYT" : isZyst(content) ? "ZYST" : "ZYS";
  const specs = isZyt(content) ? [] : isZyst(content) ? zystSharedSpecs(content.limits) : [
    { label: "Laser power options", value: content.power.map(zysNumber.format).join(", ") + " W" },
    ...content.specs,
  ];
  const image = content.views.filter((view) => !!view.image).map((view) => new URL(view.image, canonical).href);
  const groupId = canonical + "#product-group";
  const trailId = canonical + "#breadcrumb";
  const variantIds = content.models.map((model) => canonical + "#" + model.id.toLowerCase());
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemPage", "@id": canonical + "#webpage", url: canonical, name: content.seo.title,
        description: content.seo.description, inLanguage: "en", mainEntity: { "@id": groupId },
        breadcrumb: { "@id": trailId },
        ...(image.length ? { primaryImageOfPage: { "@type": "ImageObject", contentUrl: image[0] } } : {}),
      },
      {
        "@type": "BreadcrumbList", "@id": trailId,
        itemListElement: [
          ["Products", "https://www.zyroncnc.com/products"], ["Laser cutting machines", category], [content.series, canonical],
        ].map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })),
      },
      {
        "@type": "ProductGroup", "@id": groupId, name: `${content.series} ${content.name}`,
        productGroupID: family, variesBy: "https://schema.org/size", brand: { "@type": "Brand", name: "ZYRON" },
        description: content.seo.description, ...(image.length ? { image } : {}),
        hasVariant: content.models.map((model, index) => ({
          "@type": "Product", "@id": variantIds[index], model: model.id, name: `${model.id} ${content.name}`,
          url: `${canonical}?model=${model.id}`, size: isZytModel(model) ? zytRange(model.roundDiameterMm, true) : zysArea(model),
          ...("views" in model && model.views?.some((view) => view.image) ? { image: model.views.filter((view) => view.image).map((view) => new URL(view.image, canonical).href) } : {}),
          additionalProperty: (isZytModel(model) ? zytSpecs.map(({ label, value }) => ({ label, value: value(model) })) : [
            { label: "Working area", value: zysArea(model) },
            ...("xTravel" in model ? [
              { label: "X-axis travel", value: zysNumber.format(model.xTravel) + " mm" },
              { label: "Y-axis travel", value: zysNumber.format(model.yTravel) + " mm" },
              { label: "Max. acceleration", value: model.acceleration.toFixed(1) + " g" },
            ] : []),
            ...specs,
          ]).map(({ label, value }) => ({ "@type": "PropertyValue", name: label, value })),
        })),
      },
      {
        "@type": "ItemList", "@id": canonical + "#models", name: `${family} models`,
        itemListElement: variantIds.map((id, index) => ({ "@type": "ListItem", position: index + 1, item: { "@id": id } })),
      },
    ],
  };
}
