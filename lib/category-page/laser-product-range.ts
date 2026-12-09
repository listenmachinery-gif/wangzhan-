import type { PageDocument } from "@/lib/page-builder/schema";

export const LASER_PRODUCT_RANGE_DEFINITIONS = [
  {
    model: "ZYS",
    slug: "single-table-fiber-laser-cutting-machine",
    name: "Single-Table Fiber Laser Cutting Machine",
    subtitle: "Cost-Effective Precision Sheet Metal Cutting",
    description: "A single-table fiber laser cutting machine designed for accurate metal sheet cutting, combining flexible CNC control with a straightforward open-table structure for everyday fabrication.",
    highlights: [
      "Open single-table design for easy sheet loading",
      "Precise cutting of contours, holes and complex profiles",
      "Flexible processing of different sheet metal materials",
    ],
    image: "/_optimized/products/laser/range/single-table-fiber-laser-cutting-machine.webp",
    detailsLabel: "View Single-Table Laser Cutter",
    enabled: true,
  },
  {
    model: "ZYST",
    slug: "sheet-and-tube-fiber-laser-cutting-machine",
    name: "Sheet and Tube Fiber Laser Cutting Machine",
    subtitle: "Integrated Sheet and Tube Cutting Solution",
    description: "This sheet and tube fiber laser cutting machine combines flat sheet cutting and metal tube processing in one system, helping manufacturers expand production flexibility and reduce the need for separate cutting equipment.",
    highlights: [
      "Integrated cutting for metal sheets and tubes",
      "CNC processing of contours, holes, slots and profiles",
      "Flexible configuration for mixed production requirements",
    ],
    image: "/_optimized/products/laser/range/sheet-and-tube-fiber-laser-cutting-machine.webp",
    detailsLabel: "View Sheet & Tube Laser Cutter",
    enabled: true,
  },
  {
    model: "ZYT",
    slug: "fiber-tube-laser-cutting-machine",
    name: "Fiber Tube Laser Cutting Machine",
    subtitle: "Precision Laser Cutting for Tubes and Profiles",
    description: "A dedicated fiber tube laser cutting machine engineered for accurate cutting of round, square, rectangular and supported profile tubes, enabling efficient processing of tube lengths, holes, slots and complex end contours.",
    highlights: [
      "Dedicated CNC laser cutting for metal tubes",
      "Precise cutting of holes, slots and tube end profiles",
      "Flexible chuck and handling configurations for different tube sizes",
    ],
    image: "/_optimized/products/laser/range/fiber-laser-tube-cutting-machine.webp",
    detailsLabel: "View Tube Laser Cutter",
    enabled: true,
  },
] as const;

export const LASER_EXCHANGE_TABLE_SLUG = "exchange-table-fiber-laser-cutting-machine";
const UPDATED_AT = "2026-12-07T00:00:00.000Z";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function slugFromItem(item: Record<string, unknown>) {
  const href = typeof item.href === "string" ? item.href : "";
  return href.startsWith("/products/") ? href.slice(10).split(/[?#]/)[0] : "";
}

function productItem(definition: typeof LASER_PRODUCT_RANGE_DEFINITIONS[number], order: number, current: Record<string, unknown> = {}) {
  return {
    ...current,
    id: typeof current.id === "string" && current.id ? current.id : definition.slug,
    productId: typeof current.productId === "string" ? current.productId : "",
    enabled: definition.enabled,
    order,
    model: definition.model,
    label: typeof current.label === "string" ? current.label : "Fiber Laser Cutting",
    name: definition.name,
    subtitle: definition.subtitle,
    description: definition.description,
    image: definition.image,
    imageAlt: `${definition.name} by ZYRON`,
    imageTitle: definition.name,
    videoUrl: typeof current.videoUrl === "string" ? current.videoUrl : "",
    highlights: [...definition.highlights],
    href: `/products/${definition.slug}`,
    quoteLabel: "Request a Quote",
    detailsLabel: definition.detailsLabel,
    updatedAt: typeof current.updatedAt === "string" && current.updatedAt ? current.updatedAt : UPDATED_AT,
  };
}

export function createLaserProductRangeContent(currentItems: unknown[] = []) {
  const records = currentItems.filter(isRecord);
  const bySlug = new Map(records.map((item) => [slugFromItem(item), item]));
  const items: Array<Record<string, unknown>> = LASER_PRODUCT_RANGE_DEFINITIONS.map((definition, index) => productItem(definition, index + 1, bySlug.get(definition.slug)));
  const exchangeCurrent = bySlug.get(LASER_EXCHANGE_TABLE_SLUG) ?? records.find((item) => String(item.name).includes("Exchange-Table"));
  items.push({
    ...(exchangeCurrent ?? {}),
    id: typeof exchangeCurrent?.id === "string" && exchangeCurrent.id ? exchangeCurrent.id : LASER_EXCHANGE_TABLE_SLUG,
    productId: typeof exchangeCurrent?.productId === "string" ? exchangeCurrent.productId : "",
    enabled: false,
    order: 4,
    model: typeof exchangeCurrent?.model === "string" ? exchangeCurrent.model : "",
    label: typeof exchangeCurrent?.label === "string" ? exchangeCurrent.label : "Fiber Laser Cutting",
    name: typeof exchangeCurrent?.name === "string" ? exchangeCurrent.name : "Exchange-Table Fiber Laser Cutting Machine",
    subtitle: typeof exchangeCurrent?.subtitle === "string" ? exchangeCurrent.subtitle : "Automated Sheet Processing with Exchange Tables",
    description: typeof exchangeCurrent?.description === "string" ? exchangeCurrent.description : "An exchange-table fiber laser cutting system for production workflows that benefit from parallel loading and cutting.",
    image: typeof exchangeCurrent?.image === "string" && exchangeCurrent.image ? exchangeCurrent.image : "/_optimized/products/catalog/exchange-table-fiber-laser-cutting-machine.webp",
    imageAlt: typeof exchangeCurrent?.imageAlt === "string" && exchangeCurrent.imageAlt ? exchangeCurrent.imageAlt : "Exchange-Table Fiber Laser Cutting Machine by ZYRON",
    imageTitle: typeof exchangeCurrent?.imageTitle === "string" && exchangeCurrent.imageTitle ? exchangeCurrent.imageTitle : "Exchange-Table Fiber Laser Cutting Machine",
    videoUrl: typeof exchangeCurrent?.videoUrl === "string" ? exchangeCurrent.videoUrl : "",
    highlights: Array.isArray(exchangeCurrent?.highlights) ? exchangeCurrent.highlights : [],
    href: `/products/${LASER_EXCHANGE_TABLE_SLUG}`,
    quoteLabel: typeof exchangeCurrent?.quoteLabel === "string" && exchangeCurrent.quoteLabel ? exchangeCurrent.quoteLabel : "Request a Quote",
    detailsLabel: typeof exchangeCurrent?.detailsLabel === "string" && exchangeCurrent.detailsLabel ? exchangeCurrent.detailsLabel : "View Details",
    updatedAt: typeof exchangeCurrent?.updatedAt === "string" && exchangeCurrent.updatedAt ? exchangeCurrent.updatedAt : UPDATED_AT,
  });
  return {
    enabled: true,
    anchorId: "product-range",
    navigationLabel: "Product Range",
    showInNavigation: true,
    eyebrow: "PRODUCT RANGE",
    title: "Precision Fiber Laser Cutting Solutions",
    highlight: "",
    description: "Explore ZYRON fiber laser cutting machines designed for precise sheet metal cutting, integrated sheet-and-tube processing and dedicated tube cutting.",
    sourceMode: "MANUAL" as const,
    manualItems: items,
    quoteLabel: "Request a Quote",
    detailsLabel: "View Details",
    layout: "STACKED_GLASS" as const,
    itemSpacing: "BALANCED" as const,
    imagePlacement: "LEFT" as const,
  };
}

export function upgradeLaserProductRangeContent(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  const records = Array.isArray(raw.manualItems) ? raw.manualItems.filter(isRecord) : [];
  const slugs = new Set(records.map(slugFromItem));
  if (raw.layout === "LASER_EDITORIAL"
    && raw.title === "Precision Fiber Laser Cutting Solutions"
    && LASER_PRODUCT_RANGE_DEFINITIONS.every((item) => slugs.has(item.slug))) {
    return {
      ...raw,
      layout: "STACKED_GLASS",
      manualItems: records.map((item) => {
        const definition = LASER_PRODUCT_RANGE_DEFINITIONS.find((candidate) => candidate.slug === slugFromItem(item));
        return definition ? {
          ...item,
          model: definition.model,
          image: definition.image,
          imageAlt: `${definition.name} by ZYRON`,
          imageTitle: definition.name,
          detailsLabel: definition.detailsLabel,
        } : item;
      }),
    };
  }
  if (raw.layout === "STACKED_GLASS"
    && LASER_PRODUCT_RANGE_DEFINITIONS.every((item) => slugs.has(item.slug))) {
    let changed = false;
    const manualItems = (raw.manualItems as unknown[]).map((value) => {
      if (!isRecord(value)) return value;
      const definition = LASER_PRODUCT_RANGE_DEFINITIONS.find((candidate) => candidate.slug === slugFromItem(value));
      const currentLabel = typeof value.detailsLabel === "string" ? value.detailsLabel : "";
      if (!definition || (currentLabel && currentLabel !== "View Details" && currentLabel !== "View")) return value;
      changed = true;
      return { ...value, detailsLabel: definition.detailsLabel };
    });
    return changed ? { ...raw, manualItems } : raw;
  }
  const isLegacyLaserRange = raw.eyebrow === "PRODUCT RANGE"
    && LASER_PRODUCT_RANGE_DEFINITIONS.every((item) => slugs.has(item.slug))
    && slugs.has(LASER_EXCHANGE_TABLE_SLUG);
  return isLegacyLaserRange ? createLaserProductRangeContent(records) : raw;
}

export function isLaserProductRangeContent(raw: unknown) {
  if (!isRecord(raw) || !Array.isArray(raw.manualItems)) return false;
  const slugs = new Set(raw.manualItems.filter(isRecord).map(slugFromItem));
  return LASER_PRODUCT_RANGE_DEFINITIONS.every((item) => slugs.has(item.slug));
}

export function applyLaserProductRangeToDocument(document: PageDocument): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => {
      if (node.type !== "CATEGORY_PRODUCT_SERIES") return node;
      const content = upgradeLaserProductRangeContent(node.content);
      if (!isLaserProductRangeContent(content)) return node;
      const style = { ...node.style, backgroundColor: "#20252B", textColor: "#FFFFFF", paddingY: 104 };
      if (content === node.content
        && node.style?.backgroundColor === style.backgroundColor
        && node.style?.textColor === style.textColor
        && node.style?.paddingY === style.paddingY) return node;
      return {
        ...node,
        content: content as typeof node.content,
        style,
      };
    }),
  };
}
