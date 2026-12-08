import type { PageDocument, PageNode } from "@/lib/page-builder/schema";
import {
  PRODUCT_DETAIL_HERO_BACKGROUND,
  productDetailPageContentSchema,
  type ProductDetailPageContent,
} from "@/lib/product-detail/schema";

type LegacySpec = { label: string; value: string };
type SourceModule = { type: string; data: unknown };

export type ProductDetailMigrationSource = {
  productId: string;
  slug: string;
  name: string;
  summary: string;
  description: string | null;
  categoryName: string;
  image: string;
  imageAlt: string;
  modules: SourceModule[];
  legacy: {
    highlights: string[];
    specs: LegacySpec[];
    applications: string[];
    options: string[];
  };
};

type RecordValue = Record<string, unknown>;

function record(value: unknown): RecordValue {
  return value && typeof value === "object" && !Array.isArray(value) ? value as RecordValue : {};
}

function strings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && Boolean(item.trim())) : [];
}

function module(source: ProductDetailMigrationSource, ...types: string[]) {
  return source.modules.find((item) => types.includes(item.type))?.data;
}

function id(prefix: string, value: string, index: number) {
  const normalized = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 56);
  return `${prefix}-${normalized || index + 1}-${index + 1}`;
}

function fingerprint(source: ProductDetailMigrationSource) {
  const value = JSON.stringify(source);
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

function galleryItems(value: unknown, prefix: string, fallbackImage: string, fallbackAlt: string) {
  const items = Array.isArray(record(value).items) ? record(value).items as unknown[] : [];
  return items.flatMap((raw, index) => {
    const item = record(raw);
    const title = typeof item.title === "string" ? item.title : "";
    if (!title) return [];
    return [{
      id: id(prefix, title, index),
      image: typeof item.image === "string" && item.image ? item.image : fallbackImage,
      alt: typeof item.alt === "string" && item.alt ? item.alt : `${fallbackAlt} — ${title}`,
      caption: typeof item.label === "string" ? item.label : "",
      componentName: title,
      technicalDescription: typeof item.text === "string" && item.text ? item.text : title,
    }];
  });
}

function cards(value: unknown, prefix: string) {
  const items = Array.isArray(record(value).items) ? record(value).items as unknown[] : [];
  return items.flatMap((raw, index) => {
    const item = record(raw);
    const title = typeof item.title === "string" ? item.title : "";
    const description = typeof item.text === "string" ? item.text : typeof item.body === "string" ? item.body : "";
    return title && description ? [{
      id: id(prefix, title, index),
      title,
      description,
      image: typeof item.image === "string" && item.image.startsWith("/") ? item.image : "",
      imageAlt: typeof item.alt === "string" ? item.alt : "",
    }] : [];
  });
}

export function createProductDetailDraft(source: ProductDetailMigrationSource): ProductDetailPageContent {
  const hero = record(module(source, "HERO"));
  const heroImages = record(hero.images);
  const overview = record(module(source, "OVERVIEW", "SOLUTION"));
  const advantages = record(module(source, "ADVANTAGES"));
  const details = module(source, "DETAIL_GALLERY", "PRODUCT_SHOWCASE", "STRUCTURE");
  const materialGuidance = record(module(source, "MATERIAL_GUIDANCE"));
  const technical = record(module(source, "TECHNICAL"));
  const options = module(source, "OPTION_CAROUSEL");
  const applications = module(source, "APPLICATIONS", "INDUSTRY_GALLERY");
  const cta = record(module(source, "CTA"));
  const imageSrc = typeof heroImages.desktop === "string" ? heroImages.desktop : source.image;
  const imageAlt = typeof heroImages.alt === "string" ? heroImages.alt : source.imageAlt;

  const advantageItems = cards(advantages, "advantage");
  const fallbackAdvantages = source.legacy.highlights.map((title, index) => ({
    id: id("advantage", title, index), title, description: `${title} for ${source.name}.`,
  }));
  const finalAdvantages = advantageItems.length ? advantageItems : fallbackAdvantages.length ? fallbackAdvantages : [{
    id: "advantage-review-required",
    title: "Advantage data pending verification",
    description: "Add verified product-specific advantages before publication.",
  }];
  const detailItems = galleryItems(details, "detail", imageSrc, imageAlt);
  const finalDetails = detailItems.length ? detailItems : [{
    id: "detail-machine-overview", image: imageSrc, alt: imageAlt, caption: "", componentName: source.name,
    technicalDescription: source.description || source.summary,
  }];

  const materialNames = strings(materialGuidance.materials);
  const materialItems = materialNames.map((material, index) => ({
    id: id("material", material, index), material,
    capability: `Capability for ${material} must follow the selected model specification.`,
    limitations: typeof materialGuidance.note === "string" ? materialGuidance.note : "Confirm grade, thickness and process requirements before production.",
    verified: true,
    image: "",
    imageAlt: "",
  }));

  const technicalColumns = Array.isArray(technical.columns) ? (technical.columns as unknown[]).flatMap((raw, index) => {
    const column = record(raw);
    return typeof column.key === "string" && typeof column.label === "string" ? [{
      key: column.key,
      label: column.label,
      unit: typeof column.unit === "string" ? column.unit : "",
    }] : [{ key: `column-${index + 1}`, label: `Column ${index + 1}`, unit: "" }];
  }) : [];
  const technicalRows = Array.isArray(technical.rows) && technicalColumns.length ? (technical.rows as unknown[]).map((raw, index) => {
    const cells = record(raw);
    return { id: `specification-${index + 1}`, cells: Object.fromEntries(technicalColumns.map(({ key }) => [key, typeof cells[key] === "string" ? cells[key] as string : String(cells[key] ?? "")])) };
  }) : [];
  const legacyColumns = source.legacy.specs.length ? [{ key: "item", label: "Specification", unit: "" }, { key: "value", label: "Value", unit: "" }] : [];
  const legacyRows = source.legacy.specs.map((spec, index) => ({ id: `specification-${index + 1}`, cells: { item: spec.label, value: spec.value } }));
  const finalColumns = technicalColumns.length ? technicalColumns : legacyColumns;
  const finalRows = technicalRows.length ? technicalRows : legacyRows;

  const optionGallery = galleryItems(options, "option", imageSrc, imageAlt);
  const optionItems = optionGallery.length ? optionGallery.map((item) => ({
    id: item.id, title: item.componentName, description: item.technicalDescription, image: item.image, imageAlt: item.alt, compatibleModels: [], availability: "optional" as const,
  })) : source.legacy.options.map((title, index) => ({
    id: id("option", title, index), title, description: `${title} configuration for ${source.name}.`, image: "", imageAlt: "", compatibleModels: [], availability: "optional" as const,
  }));
  const finalOptions = optionItems.length ? optionItems : [{ id: "option-review-required", title: "Configuration pending verification", description: "Confirm available standard and optional configurations before publication.", image: "", imageAlt: "", compatibleModels: [], availability: "custom" as const }];

  const appCards = cards(applications, "application");
  const appItems = appCards.length ? appCards : source.legacy.applications.map((title, index) => ({ id: id("application", title, index), title, description: `${source.name} application: ${title}.` }));
  const finalApplications = (appItems.length ? appItems : [{ id: "application-review-required", title: "Application pending verification", description: "Confirm the actual workpiece and industry application before publication." }]).map((item) => ({
    ...item,
    productOrPart: item.title,
    image: "image" in item ? item.image : "",
    imageAlt: "imageAlt" in item ? item.imageAlt : "",
    href: `/products/${source.slug}`,
  }));

  const overviewParagraphs = strings(overview.paragraphs);
  const reviewNotes = [
    ...(!source.modules.length ? ["Review required: structured product modules are missing."] : []),
    ...(finalAdvantages.some((item) => item.id === "advantage-review-required") ? ["Review required: product advantages are missing."] : []),
    ...(!finalRows.length ? ["Review required: technical specification rows are missing."] : []),
    ...(finalOptions.some((item) => item.id === "option-review-required") ? ["Review required: product configurations are missing."] : []),
    ...(finalApplications.some((item) => item.id === "application-review-required") ? ["Review required: product applications are missing."] : []),
  ];

  return productDetailPageContentSchema.parse({
    schemaVersion: 1,
    productId: source.productId,
    slug: source.slug,
    migrationStatus: reviewNotes.length ? "needs-review" : "ready",
    sourceFingerprint: fingerprint(source),
    reviewNotes,
    hero: {
      eyebrow: typeof hero.eyebrow === "string" ? hero.eyebrow : source.categoryName.toUpperCase(),
      title: typeof hero.title === "string" ? hero.title : source.name,
      tagline: typeof hero.tagline === "string" ? hero.tagline : "",
      paragraphs: [typeof hero.intro === "string" ? hero.intro : source.summary],
      highlights: (strings(hero.valuePoints).length ? strings(hero.valuePoints) : source.legacy.highlights).slice(0, 3).length
        ? (strings(hero.valuePoints).length ? strings(hero.valuePoints) : source.legacy.highlights).slice(0, 3)
        : [source.categoryName],
      backgroundImage: PRODUCT_DETAIL_HERO_BACKGROUND,
      image: imageSrc,
      imageAlt,
      imageCaption: "",
      imagePosition: "center",
      imageScale: 1,
      primaryCta: { label: "Request a Quote", href: "#request-a-quote" },
      secondaryCta: { label: "View Specifications", href: "#technical-specifications" },
    },
    sections: {
      overview: {
        eyebrow: typeof overview.eyebrow === "string" ? overview.eyebrow : "OVERVIEW",
        title: typeof overview.title === "string" ? overview.title : `What Is the ${source.name}?`,
        description: "",
        paragraphs: overviewParagraphs.length ? overviewParagraphs : [source.description || source.summary],
        highlights: source.legacy.specs.slice(0, 4).map((spec) => ({ label: spec.label, value: spec.value })),
        image: { src: imageSrc, alt: imageAlt, caption: "" },
      },
      "core-advantages": { eyebrow: "CORE ADVANTAGES", title: typeof advantages.title === "string" ? advantages.title : "Core Advantages", description: "", items: finalAdvantages.map((item) => ({ ...item, image: "image" in item ? item.image : "", imageAlt: "imageAlt" in item ? item.imageAlt : "" })) },
      "product-details": { eyebrow: "PRODUCT DETAILS", title: record(details).title as string || "Product Details", description: "", items: finalDetails },
      "material-versatility": { eyebrow: "MATERIAL VERSATILITY", title: typeof materialGuidance.title === "string" ? materialGuidance.title : "Material Versatility", description: "", items: materialItems, note: typeof materialGuidance.note === "string" ? materialGuidance.note : "Confirm material grade and model capacity before production." },
      "technical-specifications": { eyebrow: "TECHNICAL SPECIFICATIONS", title: typeof technical.title === "string" ? technical.title : "Technical Specifications", description: strings(technical.paragraphs)[0] ?? "Model-specific technical data.", columns: finalColumns, rows: finalRows, note: "Specifications are subject to the selected model and confirmed quotation." },
      "optional-configurations": { eyebrow: "OPTIONAL CONFIGURATIONS", title: record(options).title as string || "Optional Configurations", description: "", items: finalOptions },
      "industry-applications": { eyebrow: "INDUSTRY APPLICATIONS", title: record(applications).title as string || "Industry Applications", description: "", items: finalApplications },
      "request-a-quote": {
        eyebrow: typeof cta.eyebrow === "string" ? cta.eyebrow : "REQUEST A QUOTE",
        title: typeof cta.title === "string" ? cta.title : `Tell Us About Your ${source.name} Requirements.`,
        description: strings(cta.paragraphs)[0] ?? "Share your material, working dimensions, required capacity and production goals.",
        services: [
          { id: "selection", number: "01", title: "Machine Selection", description: "Application-based equipment guidance." },
          { id: "capacity", number: "02", title: "Capacity Review", description: "Material, dimensions and production requirement review." },
          { id: "configuration", number: "03", title: "Configuration Support", description: "Controls, tooling and optional equipment review." },
          { id: "quotation", number: "04", title: "Detailed Quotation", description: "A clear commercial scope after technical confirmation." },
        ],
        formHeading: "Tell Us About Your Project",
        formDescription: `The selected product, ${source.name}, will be included with your inquiry.`,
        submitLabel: "Request a Quote",
        successMessage: "Thank you. Your inquiry has been received. Our team will reply soon.",
        fields: {
          name: { label: "Name", placeholder: "Your name", required: true },
          company: { label: "Company", placeholder: "Company name", required: false },
          email: { label: "Email", placeholder: "name@company.com", required: true },
          phone: { label: "WhatsApp / Phone", placeholder: "+86 156 5553 7083", required: false },
          country: { label: "Destination Country", placeholder: "Country / region", required: false },
          requirement: { label: "Production Requirement", placeholder: "Material, thickness, working size and production volume", required: true },
        },
      },
    },
    seo: {
      title: `${source.name} | ZYRON Heavy Industry`,
      description: source.summary,
      canonical: `/products/${source.slug}`,
      openGraphImage: imageSrc,
      openGraphImageAlt: imageAlt,
      robotsIndex: true,
    },
  });
}

export function productDetailDocument(content: ProductDetailPageContent): PageDocument {
  return {
    schemaVersion: 1,
    renderMode: "REPLACE_LEGACY",
    nodes: [{
      id: "product-detail-page",
      type: "PRODUCT_DETAIL_PAGE" as PageNode["type"],
      placement: "REPLACE_LEGACY",
      content: structuredClone(content) as PageNode["content"],
    }],
  };
}

export function shouldInitializeProductDetail(document: PageDocument | null | undefined) {
  return !document?.nodes.some((node) => node.type === ("PRODUCT_DETAIL_PAGE" as PageNode["type"]));
}

export function shouldRefreshProductDetail(document: PageDocument | null | undefined) {
  const node = document?.nodes.find((item) => item.type === ("PRODUCT_DETAIL_PAGE" as PageNode["type"]));
  const parsed = productDetailPageContentSchema.safeParse(node?.content);
  return parsed.success && parsed.data.migrationStatus === "needs-review";
}

