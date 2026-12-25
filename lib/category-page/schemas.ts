import { z } from "zod";

export const CATEGORY_PAGE_COMPONENT_TYPES = [
  "CATEGORY_HERO",
  "CATEGORY_STICKY_NAV",
  "CATEGORY_OVERVIEW",
  "CATEGORY_PRODUCT_SERIES",
  "CATEGORY_COMPARISON",
  "CATEGORY_SHEARING_SELECTOR",
  "CATEGORY_CORE_COMPONENT_SHOWCASE",
  "CATEGORY_ADVANTAGES",
  "CATEGORY_APPLICATIONS",
  "CATEGORY_SELECTION_GUIDE",
  "CATEGORY_ACCESSORIES",
  "CATEGORY_GLOBAL_STORIES",
  "CATEGORY_FAQ",
  "CATEGORY_RESOURCES",
  "CATEGORY_INQUIRY",
] as const;

export type CategoryPageComponentType = (typeof CATEGORY_PAGE_COMPONENT_TYPES)[number];

const text = z.string().max(5_000).refine((value) => !/<\/?script\b/i.test(value), "Script markup is not allowed.");
const shortText = z.string().max(240).refine((value) => !/<\/?script\b/i.test(value), "Script markup is not allowed.");
const requiredShortText = shortText.trim().min(1);
const anchor = z.string().trim().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a six-digit hex color.");
const mediaPath = z.string().max(2_048).refine((value) => value === "" || (value.startsWith("/") && !value.startsWith("//")), "Use a site-relative media path.");
const safeUrl = z.string().max(2_048).refine((value) => value === "" || value.startsWith("#") || (value.startsWith("/") && !value.startsWith("//")) || value.startsWith("https://"), "Use an anchor, site-relative path, or HTTPS URL.");

const moduleBase = z.object({
  enabled: z.boolean().default(true),
  anchorId: anchor,
  navigationLabel: requiredShortText,
  showInNavigation: z.boolean().default(true),
}).strict();

const sectionHeading = {
  eyebrow: shortText,
  title: requiredShortText,
  description: text,
};

const statSchema = z.object({ id: requiredShortText, value: requiredShortText, label: requiredShortText }).strict();
const linkSchema = z.object({ id: requiredShortText, label: requiredShortText, href: safeUrl }).strict();
const factSchema = z.object({ id: requiredShortText, label: requiredShortText, value: requiredShortText }).strict();
const textItemSchema = z.object({ id: requiredShortText, title: requiredShortText, description: text }).strict();
const diagramAnnotationSchema = z.object({
  id: requiredShortText,
  text: requiredShortText,
  xPercent: z.number().min(0).max(100),
  yPercent: z.number().min(0).max(100),
  kind: z.enum(["CALLOUT", "CAPTION"]),
  align: z.enum(["LEFT", "CENTER", "RIGHT"]),
  size: z.enum(["DEFAULT", "COMPACT"]).default("DEFAULT"),
}).strict();

export const categoryHeroContentSchema = moduleBase.extend({
  layout: z.enum(["DEFAULT", "MACHINE_SHOWCASE"]).default("DEFAULT"),
  categoryLabel: requiredShortText,
  title: requiredShortText,
  highlight: shortText,
  description: text,
  secondaryDescription: text.default(""),
  tags: z.array(requiredShortText).max(8).default([]),
  emphasis: shortText.default(""),
  image: mediaPath,
  imageAlt: requiredShortText,
  backgroundImage: mediaPath,
  videoUrl: safeUrl,
  primaryLabel: requiredShortText,
  primaryHref: safeUrl,
  secondaryLabel: shortText,
  secondaryHref: safeUrl,
  stats: z.array(statSchema).max(8),
}).strict();

export const categoryStickyNavContentSchema = moduleBase.extend({
  stickyOffset: z.number().int().min(0).max(200),
  quoteLabel: shortText,
}).strict();

export const categoryOverviewContentSchema = moduleBase.extend({
  ...sectionHeading,
  definition: text,
  workingPrinciple: text,
  advantages: z.array(requiredShortText).max(12),
  applications: z.array(requiredShortText).max(12),
  facts: z.array(factSchema).max(16),
  image: mediaPath,
  imageAlt: requiredShortText,
  imageCaption: shortText,
  paragraphs: z.array(text).max(8).default([]),
  applicationCards: z.array(textItemSchema.extend({ icon: shortText.default("") }).strict()).max(12).default([]),
  principleImage: mediaPath.default(""),
  principleImageAlt: shortText.default(""),
  layout: z.enum(["DEFAULT", "SHEARING_DIAGRAM"]).default("DEFAULT"),
  diagramPosition: z.enum(["TOP", "CENTER"]).default("TOP"),
  diagramAspectRatio: z.string().regex(/^\d+(?:\.\d+)?\s*\/\s*[1-9]\d*(?:\.\d+)?$/).default("1774 / 887"),
  diagramAnnotations: z.array(diagramAnnotationSchema).max(20).default([]),
}).strict();

export const categoryProductCardSchema = z.object({
  id: requiredShortText,
  productId: shortText,
  enabled: z.boolean().default(true),
  order: z.number().int().min(1).max(999).default(1),
  model: shortText.default(""),
  label: shortText,
  name: requiredShortText,
  subtitle: shortText,
  description: text,
  image: mediaPath,
  imageAlt: requiredShortText,
  imageTitle: shortText.default(""),
  videoUrl: safeUrl,
  highlights: z.array(requiredShortText).max(8),
  href: safeUrl,
  quoteLabel: shortText.default(""),
  detailsLabel: shortText.default(""),
  updatedAt: shortText.default(""),
}).strict();

export const categoryProductSeriesContentSchema = moduleBase.extend({
  ...sectionHeading,
  highlight: shortText.default(""),
  sourceMode: z.enum(["AUTO", "MANUAL"]),
  manualItems: z.array(categoryProductCardSchema).max(24),
  quoteLabel: requiredShortText,
  detailsLabel: requiredShortText,
  layout: z.enum(["GRID", "SHOWCASE", "STACKED_GLASS", "LASER_EDITORIAL"]).default("GRID"),
  itemSpacing: z.enum(["COMPACT", "BALANCED", "RELAXED"]).default("BALANCED"),
  imagePlacement: z.enum(["LEFT", "ALTERNATING"]).default("LEFT"),
}).strict();

const comparisonProductSchema = z.object({
  id: requiredShortText,
  name: requiredShortText,
  image: mediaPath,
  imageAlt: requiredShortText,
  href: safeUrl,
}).strict();

const comparisonTableSchema = z.object({
  headers: z.array(requiredShortText).min(2).max(10),
  rows: z.array(z.array(shortText).min(2).max(10)).max(30),
}).strict().superRefine((table, context) => {
  table.rows.forEach((row, index) => {
    if (row.length !== table.headers.length) context.addIssue({ code: "custom", path: ["rows", index], message: "Every table row must match the header count." });
  });
});

const titledComparisonTableSchema = z.object({
  id: requiredShortText,
  title: requiredShortText,
  comparison: comparisonTableSchema,
}).strict();

export const categoryComparisonContentSchema = moduleBase.extend({
  ...sectionHeading,
  layout: z.enum(["DEFAULT", "SHEARING_MATRIX"]).default("DEFAULT"),
  products: z.array(comparisonProductSchema).min(1).max(8),
  comparison: comparisonTableSchema,
  comparisonTables: z.array(titledComparisonTableSchema).max(4).default([]),
  disclaimer: text,
  secondaryDisclaimer: text.default(""),
  ctaTitle: shortText,
  ctaDescription: text,
  ctaLabel: shortText,
  ctaHref: safeUrl,
}).strict();

const selectorStepSchema = z.object({
  id: requiredShortText,
  number: requiredShortText,
  title: requiredShortText,
  description: text,
}).strict();

const calculatorSectionSchema = z.object({
  id: requiredShortText,
  title: requiredShortText,
  description: text,
}).strict();

const calculatorFaqSchema = z.object({
  id: requiredShortText,
  question: requiredShortText,
  answer: text.min(1),
}).strict();

const pressBrakeCalculatorContentSchema = z.object({
  tensileStrengthLabel: requiredShortText,
  dieOpeningLabel: requiredShortText,
  requiredForceLabel: requiredShortText,
  calculateLabel: requiredShortText,
  staleResultLabel: requiredShortText.default("Inputs changed. Calculate again to refresh the result."),
  resultDisclaimer: text.default("Air bending estimate only. Actual requirements depend on material properties, tooling geometry, and machine conditions. Verify press brake and tooling capacity before production."),
  inputTitle: shortText.optional(),
  inputDescription: text.optional(),
  resultsTitle: shortText.optional(),
  liveLabel: shortText.optional(),
  dieModeLabel: shortText.optional(),
  bendingMethodLabel: shortText.optional(),
  unitSystemLabel: shortText.optional(),
  safetyMarginLabel: shortText.optional(),
  forcePerLengthLabel: shortText.optional(),
  dieRatioLabel: shortText.optional(),
  radiusLabel: shortText.optional(),
  flangeLabel: shortText.optional(),
  capacityLabel: shortText.optional(),
  copyResultsLabel: shortText.optional(),
  copyLinkLabel: shortText.optional(),
  printLabel: shortText.optional(),
  copiedLabel: shortText.optional(),
  materialSourceNote: text.optional(),
  methodDisclaimer: text.optional(),
  selectionDisclaimer: text.optional(),
  recommendationTitle: shortText.optional(),
  recommendationDescription: text.optional(),
  recommendationButtonLabel: shortText.optional(),
  recommendationHref: safeUrl.optional(),
  safetyMarginDefault: z.number().min(0).max(30).optional(),
  safetyMarginMin: z.number().min(0).max(30).optional(),
  safetyMarginMax: z.number().min(0).max(30).optional(),
  sections: z.array(calculatorSectionSchema).max(8).optional(),
  faqs: z.array(calculatorFaqSchema).max(12).optional(),
}).strict().superRefine((content, context) => {
  if (content.safetyMarginMin !== undefined
    && content.safetyMarginDefault !== undefined
    && content.safetyMarginMax !== undefined
    && (content.safetyMarginMin > content.safetyMarginDefault || content.safetyMarginDefault > content.safetyMarginMax)) {
    context.addIssue({ code: "custom", path: ["safetyMarginDefault"], message: "Default margin must remain within the configured range." });
  }
  const sections = content.sections ?? [];
  const faqs = content.faqs ?? [];
  if (new Set(sections.map((section) => section.id)).size !== sections.length) {
    context.addIssue({ code: "custom", path: ["sections"], message: "Calculator section IDs must be unique." });
  }
  if (new Set(faqs.map((faq) => faq.id)).size !== faqs.length) {
    context.addIssue({ code: "custom", path: ["faqs"], message: "Calculator FAQ IDs must be unique." });
  }
});

const laserMaterialSchema = z.object({
  id: requiredShortText,
  name: requiredShortText,
  enabled: z.boolean().default(true),
  allowedGases: z.array(z.enum(["oxygen", "nitrogen", "air"])).min(1).max(3),
}).strict();

const laserReferenceRowSchema = z.object({
  laserPowerKw: z.number().positive().max(200),
  maxThicknessByMaterial: z.record(requiredShortText, z.number().positive().max(200)),
}).strict();

const nullableProcessNumber = z.number().positive().max(100_000).nullable();

const laserProcessRecordSchema = z.object({
  id: requiredShortText,
  enabled: z.boolean().default(true),
  material: requiredShortText,
  materialGrade: shortText.nullable().default(null),
  thicknessMm: z.number().positive().max(200),
  assistGas: z.enum(["oxygen", "nitrogen", "air"]),
  performance: z.enum(["economy", "balanced", "high"]),
  laserPowerKw: z.number().positive().max(200),
  speedMin: nullableProcessNumber,
  speedMax: nullableProcessNumber,
  pressureMin: nullableProcessNumber,
  pressureMax: nullableProcessNumber,
  nozzleDiameter: nullableProcessNumber,
  nozzleType: z.enum(["single", "double"]).nullable(),
  focusMin: z.number().min(-100).max(100).nullable(),
  focusMax: z.number().min(-100).max(100).nullable(),
  focusReference: shortText.nullable().default(null),
  cuttingHeightMin: nullableProcessNumber,
  cuttingHeightMax: nullableProcessNumber,
  laserSource: shortText.nullable().default(null),
  cuttingHead: shortText.nullable().default(null),
  sourceName: requiredShortText,
  sourceUrl: safeUrl.nullable().default(null),
  verificationStatus: z.enum(["published", "observed", "verified", "unverified"]),
  lastVerifiedAt: shortText.nullable().default(null),
}).strict();

export const laserPowerCalculatorContentSchema = z.object({
  inputTitle: requiredShortText,
  inputDescription: text,
  resultsTitle: requiredShortText,
  materialLabel: requiredShortText,
  thicknessLabel: requiredShortText,
  assistGasLabel: requiredShortText,
  performanceLabel: requiredShortText,
  calculateLabel: requiredShortText,
  resetLabel: requiredShortText,
  recommendedPowerLabel: requiredShortText,
  cuttingSpeedLabel: requiredShortText,
  gasPressureLabel: requiredShortText,
  nozzleLabel: requiredShortText,
  focusPositionLabel: requiredShortText,
  cuttingHeightLabel: requiredShortText,
  dataUnavailableLabel: requiredShortText,
  referenceOnlyLabel: text,
  unsupportedLabel: text,
  disclaimer: text,
  availablePowersKw: z.array(z.number().positive().max(200)).min(1).max(30),
  materials: z.array(laserMaterialSchema).min(1).max(20),
  referenceTable: z.array(laserReferenceRowSchema).min(1).max(50),
  processRecords: z.array(laserProcessRecordSchema).max(2_000),
  defaultMaterial: requiredShortText,
  defaultThicknessMm: z.number().positive().max(200),
  defaultAssistGas: z.enum(["oxygen", "nitrogen", "air"]),
  defaultPerformance: z.enum(["economy", "balanced", "high"]),
  activeLaserSource: shortText.nullable().default(null),
  activeCuttingHead: shortText.nullable().default(null),
  activeNozzleType: z.enum(["single", "double"]).nullable().default(null),
  referenceSourceName: requiredShortText,
  referenceSourceUrl: safeUrl,
  referenceLastReviewedAt: requiredShortText,
}).strict().superRefine((content, context) => {
  const materialIds = new Set(content.materials.map((material) => material.id));
  if (materialIds.size !== content.materials.length) {
    context.addIssue({ code: "custom", path: ["materials"], message: "Material IDs must be unique." });
  }
  if (!materialIds.has(content.defaultMaterial)) {
    context.addIssue({ code: "custom", path: ["defaultMaterial"], message: "Default material must be enabled in the material list." });
  }
  if (new Set(content.processRecords.map((record) => record.id)).size !== content.processRecords.length) {
    context.addIssue({ code: "custom", path: ["processRecords"], message: "Process record IDs must be unique." });
  }
  content.processRecords.forEach((record, index) => {
    if (!materialIds.has(record.material)) {
      context.addIssue({ code: "custom", path: ["processRecords", index, "material"], message: "Process material must exist in the material list." });
    }
  });
});

export const categoryShearingSelectorContentSchema = moduleBase.extend({
  ...sectionHeading,
  layout: z.enum(["MACHINE_SELECTOR", "PRESS_BRAKE_TONNAGE_CALCULATOR", "LASER_POWER_CALCULATOR"]).default("MACHINE_SELECTOR"),
  formTitle: requiredShortText,
  formDescription: text,
  materialLabel: requiredShortText,
  materialPlaceholder: requiredShortText,
  thicknessLabel: requiredShortText,
  thicknessPlaceholder: requiredShortText,
  lengthLabel: requiredShortText,
  lengthPlaceholder: requiredShortText,
  submitLabel: requiredShortText,
  resetLabel: requiredShortText,
  steps: z.array(selectorStepSchema).length(3),
  modalTitle: requiredShortText,
  bestMatchLabel: requiredShortText,
  alternativeLabel: requiredShortText,
  modelLabel: requiredShortText,
  maxThicknessLabel: requiredShortText,
  maxWidthLabel: requiredShortText,
  sameCapacityLabel: requiredShortText,
  successMessage: requiredShortText,
  viewMachineLabel: requiredShortText,
  quoteLabel: requiredShortText,
  quoteHref: safeUrl,
  noMatchTitle: requiredShortText,
  noMatchDescription: text,
  noMatchCtaLabel: requiredShortText,
  noMatchCtaHref: safeUrl,
  calculator: pressBrakeCalculatorContentSchema.optional(),
  laserCalculator: laserPowerCalculatorContentSchema.optional(),
}).strict();

const coreComponentPointSchema = z.object({
  id: requiredShortText,
  title: requiredShortText,
  description: requiredShortText,
}).strict();

export const categoryCoreComponentShowcaseContentSchema = moduleBase.extend({
  moduleNumber: requiredShortText,
  eyebrow: requiredShortText,
  titleLineOne: requiredShortText,
  titleLineTwo: requiredShortText,
  subtitle: requiredShortText,
  description: text.min(1),
  image: mediaPath,
  imageAlt: requiredShortText,
  points: z.array(coreComponentPointSchema).min(1).max(8),
  backgroundColor: color,
  titleColor: color,
  accentColor: color,
}).strict();

const advantageSchema = textItemSchema.extend({
  icon: z.enum(["quality", "global", "engineering", "custom", "delivery", "support"]),
  subtitle: shortText,
  image: mediaPath,
  imageAlt: shortText,
  points: z.array(textItemSchema).max(8),
}).strict();

export const categoryAdvantagesContentSchema = moduleBase.extend({
  ...sectionHeading,
  items: z.array(advantageSchema).min(1).max(12),
  layout: z.enum(["TABS", "ENGINEERING_GRID"]).default("TABS"),
  disclaimer: text.default(""),
}).strict();

const applicationSchema = textItemSchema.extend({
  image: mediaPath,
  imageAlt: requiredShortText,
  icon: shortText,
  href: safeUrl,
}).strict();

export const categoryApplicationsContentSchema = moduleBase.extend({
  ...sectionHeading,
  items: z.array(applicationSchema).max(24),
  exploreLabel: requiredShortText,
  layout: z.enum(["CARDS", "PHOTO_GRID"]).default("CARDS"),
}).strict();

const factorSchema = textItemSchema.extend({
  value: shortText,
  question: shortText.default(""),
  options: z.array(shortText).max(12).default([]),
  icon: shortText.default(""),
}).strict();
const tableSchema = z.object({
  headers: z.array(requiredShortText).min(1).max(10),
  rows: z.array(z.array(shortText).min(1).max(10)).max(30),
}).strict().superRefine((table, context) => {
  table.rows.forEach((row, index) => {
    if (row.length !== table.headers.length) context.addIssue({ code: "custom", path: ["rows", index], message: "Every table row must match the header count." });
  });
});

export const categorySelectionGuideContentSchema = moduleBase.extend({
  ...sectionHeading,
  namingTitle: shortText,
  namingDescription: text,
  factors: z.array(factorSchema).max(20),
  tips: z.array(requiredShortText).max(12),
  comparison: tableSchema,
  documentLinks: z.array(linkSchema).max(12),
  layout: z.enum(["GUIDE", "FACTOR_GRID"]).default("GUIDE"),
  introParagraphs: z.array(text).max(6).default([]),
  ctaTitle: shortText.default(""),
  ctaDescription: text.default(""),
  ctaLabel: shortText.default(""),
  ctaHref: safeUrl.default(""),
}).strict();

const accessorySchema = textItemSchema.extend({
  image: mediaPath,
  imageAlt: requiredShortText,
  videoUrl: safeUrl,
  highlights: z.array(requiredShortText).max(8),
  href: safeUrl,
}).strict();

export const categoryAccessoriesContentSchema = moduleBase.extend({
  ...sectionHeading,
  items: z.array(accessorySchema).max(20),
  quoteLabel: requiredShortText,
}).strict();

const storySchema = z.object({
  id: requiredShortText,
  title: requiredShortText,
  description: text,
  country: shortText,
  equipment: shortText,
  date: shortText,
  image: mediaPath,
  imageAlt: requiredShortText,
  videoUrl: safeUrl,
  quote: text,
  href: safeUrl,
}).strict();

export const categoryGlobalStoriesContentSchema = moduleBase.extend({
  ...sectionHeading,
  sourceMode: z.enum(["AUTO", "MANUAL"]),
  manualItems: z.array(storySchema).max(24),
  stats: z.array(statSchema).max(8),
  tabs: z.array(z.enum(["SHIPMENTS", "STORIES", "REVIEWS"])).min(1).max(3),
  showFilters: z.boolean(),
  pageSize: z.number().int().min(1).max(24),
}).strict();

const faqItemSchema = z.object({
  id: requiredShortText,
  order: z.number().int().min(1).max(999),
  question: requiredShortText,
  answer: text.min(1),
  keywords: z.array(shortText).max(30).default([]),
  enabled: z.boolean().default(true),
  internalNote: text.default(""),
  relatedLabel: shortText.default(""),
  relatedHref: safeUrl.default(""),
}).strict();

const faqCategorySchema = z.object({
  id: requiredShortText,
  order: z.number().int().min(1).max(999),
  title: requiredShortText,
  enabled: z.boolean().default(true),
  items: z.array(faqItemSchema).max(40),
}).strict();

const faqCtaSchema = z.object({
  heading: requiredShortText,
  description: text,
  primaryLabel: requiredShortText,
  primaryHref: safeUrl,
  secondaryLabel: requiredShortText,
  secondaryHref: safeUrl,
}).strict();

export const categoryFaqContentSchema = moduleBase.extend({
  ...sectionHeading,
  subtitle: shortText,
  searchPlaceholder: requiredShortText,
  defaultOpenItem: shortText,
  expandLabel: requiredShortText,
  collapseLabel: requiredShortText,
  noResultsLabel: requiredShortText,
  resultSingularLabel: requiredShortText,
  resultPluralLabel: requiredShortText,
  categories: z.array(faqCategorySchema).max(20),
  cta: faqCtaSchema,
}).strict().superRefine((content, context) => {
  const categoryIds = content.categories.map((category) => category.id);
  if (new Set(categoryIds).size !== categoryIds.length) {
    context.addIssue({ code: "custom", path: ["categories"], message: "FAQ category IDs must be unique." });
  }

  const itemIds = content.categories.flatMap((category) => category.items.map((item) => item.id));
  if (new Set(itemIds).size !== itemIds.length) {
    context.addIssue({ code: "custom", path: ["categories"], message: "FAQ item IDs must be unique across the module." });
  }
});

const resourceSchema = z.object({
  id: requiredShortText,
  type: z.enum(["ARTICLE", "GUIDE", "MANUAL", "VIDEO"]),
  title: requiredShortText,
  description: text,
  image: mediaPath,
  imageAlt: requiredShortText,
  href: safeUrl,
}).strict();

export const categoryResourcesContentSchema = moduleBase.extend({
  ...sectionHeading,
  sourceMode: z.enum(["AUTO", "MANUAL"]),
  items: z.array(resourceSchema).max(24),
}).strict();

export const categoryInquiryContentSchema = moduleBase.extend({
  ...sectionHeading,
  services: z.array(textItemSchema.extend({ image: mediaPath.optional(), imageAlt: shortText.optional() }).strict()).max(8),
  submitLabel: requiredShortText,
  successMessage: requiredShortText,
  fallbackHref: safeUrl,
}).strict();

export const categoryPageContentSchemas = {
  CATEGORY_HERO: categoryHeroContentSchema,
  CATEGORY_STICKY_NAV: categoryStickyNavContentSchema,
  CATEGORY_OVERVIEW: categoryOverviewContentSchema,
  CATEGORY_PRODUCT_SERIES: categoryProductSeriesContentSchema,
  CATEGORY_COMPARISON: categoryComparisonContentSchema,
  CATEGORY_SHEARING_SELECTOR: categoryShearingSelectorContentSchema,
  CATEGORY_CORE_COMPONENT_SHOWCASE: categoryCoreComponentShowcaseContentSchema,
  CATEGORY_ADVANTAGES: categoryAdvantagesContentSchema,
  CATEGORY_APPLICATIONS: categoryApplicationsContentSchema,
  CATEGORY_SELECTION_GUIDE: categorySelectionGuideContentSchema,
  CATEGORY_ACCESSORIES: categoryAccessoriesContentSchema,
  CATEGORY_GLOBAL_STORIES: categoryGlobalStoriesContentSchema,
  CATEGORY_FAQ: categoryFaqContentSchema,
  CATEGORY_RESOURCES: categoryResourcesContentSchema,
  CATEGORY_INQUIRY: categoryInquiryContentSchema,
} as const;

export const CATEGORY_PAGE_MODULE_LABELS: Record<CategoryPageComponentType, { label: string; description: string }> = {
  CATEGORY_HERO: { label: "类目首屏", description: "类目 H1、设备主图、视频、按钮与真实数据" },
  CATEGORY_STICKY_NAV: { label: "类目吸顶导航", description: "根据已启用模块自动生成页内导航" },
  CATEGORY_OVERVIEW: { label: "设备概览", description: "设备定义、工作原理、优势、应用和技术数据" },
  CATEGORY_PRODUCT_SERIES: { label: "产品系列", description: "自动读取或手动选择当前类目产品" },
  CATEGORY_COMPARISON: { label: "机器对比", description: "产品定位、驱动方式与适用生产条件对比" },
  CATEGORY_SHEARING_SELECTOR: { label: "智能剪板机选型", description: "根据材料、厚度和切割长度推荐真实剪板机型号" },
  CATEGORY_CORE_COMPONENT_SHOWCASE: { label: "核心部件展示", description: "可复用于产品系列页的核心部件、图片与技术卖点展示" },
  CATEGORY_ADVANTAGES: { label: "ZYRON 优势", description: "可切换的制造、工程、配置与支持优势" },
  CATEGORY_APPLICATIONS: { label: "行业应用", description: "当前设备的工业应用场景与解决方案链接" },
  CATEGORY_SELECTION_GUIDE: { label: "选型指南", description: "选型因素、技术提示、对比表和文档" },
  CATEGORY_ACCESSORIES: { label: "工具与配件", description: "当前类目的刀具、模具和可选配件" },
  CATEGORY_GLOBAL_STORIES: { label: "全球交付案例", description: "复用真实发货、案例和评价资料" },
  CATEGORY_FAQ: { label: "技术 FAQ", description: "服务器渲染的技术问答手风琴" },
  CATEGORY_RESOURCES: { label: "知识中心", description: "文章、指南、说明书与视频资源" },
  CATEGORY_INQUIRY: { label: "类目询盘", description: "携带类目和产品上下文的询盘表单" },
};
