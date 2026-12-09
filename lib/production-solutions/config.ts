import { z } from "zod";

import type { PageDocument, PageNode } from "@/lib/page-builder/schema";

const shortText = z.string().max(240);
const longText = z.string().max(5_000);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const percentage = z.number().min(0).max(100);
const safeHref = z.string().max(2_048).refine(
  (value) => value.startsWith("#")
    || (value.startsWith("/") && !value.startsWith("//"))
    || value.startsWith("https://"),
  "Use a page anchor, site-relative, or HTTPS URL.",
);
const mediaPath = z.string().max(2_048).refine(
  (value) => value.startsWith("/") && !value.startsWith("//"),
  "Use a site-relative media path.",
);

export const productionSolutionAnnotationSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  enabled: z.boolean(),
  order: z.number().int().min(0).max(99),
  label: shortText.min(1),
  labelZh: shortText.min(1),
  labelX: percentage,
  labelY: percentage,
  lineStartX: percentage,
  lineStartY: percentage,
  anchorX: percentage,
  anchorY: percentage,
}).strict();

export const productionSolutionItemSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  enabled: z.boolean(),
  status: z.enum(["draft", "published"]),
  order: z.number().int().min(0).max(99),
  number: z.string().min(1).max(12),
  title: shortText.min(1),
  titleZh: shortText.min(1),
  navLabel: shortText.min(1),
  description: longText.min(1),
  descriptionZh: longText.min(1),
  image: mediaPath,
  imageAlt: shortText.min(1),
  annotations: z.array(productionSolutionAnnotationSchema).min(1).max(16),
}).strict().superRefine((solution, context) => {
  const ids = new Set(solution.annotations.map((annotation) => annotation.id));
  if (ids.size !== solution.annotations.length) {
    context.addIssue({ code: "custom", path: ["annotations"], message: "Annotation IDs must be unique within a solution." });
  }
});

export const productionSolutionsAppearanceSchema = z.object({
  backgroundColor: hexColor,
  surfaceColor: hexColor,
  textColor: hexColor,
  mutedTextColor: hexColor,
  accentColor: hexColor,
  annotationBackgroundColor: hexColor,
  annotationTextColor: hexColor,
  borderColor: hexColor,
  maxWidth: z.number().int().min(960).max(1_920),
  paddingY: z.number().int().min(48).max(180),
  stageRadius: z.number().int().min(0).max(24),
  eyebrowSize: z.number().int().min(11).max(20),
  titleSize: z.number().int().min(40).max(72),
  titleWeight: z.number().int().min(400).max(800),
  subtitleSize: z.number().int().min(16).max(32),
  descriptionSize: z.number().int().min(14).max(28),
  annotationSize: z.number().int().min(9).max(18),
  navigationSize: z.number().int().min(11).max(20),
  animationDuration: z.number().int().min(0).max(1_000),
}).strict();

export const productionSolutionsContentSchema = z.object({
  enabled: z.boolean(),
  eyebrow: shortText,
  title: shortText.min(1),
  subtitle: shortText,
  description: longText,
  ctaLabel: shortText.min(1),
  ctaHref: safeHref,
  autoplayEnabled: z.boolean(),
  autoplayInterval: z.number().int().min(3_000).max(30_000),
  animationEnabled: z.boolean(),
  appearance: productionSolutionsAppearanceSchema,
  solutions: z.array(productionSolutionItemSchema).min(1).max(10),
}).strict().superRefine((content, context) => {
  const ids = new Set(content.solutions.map((solution) => solution.id));
  if (ids.size !== content.solutions.length) {
    context.addIssue({ code: "custom", path: ["solutions"], message: "Solution IDs must be unique." });
  }
});

export type ProductionSolutionAnnotation = z.infer<typeof productionSolutionAnnotationSchema>;
export type ProductionSolutionItem = z.infer<typeof productionSolutionItemSchema>;
export type ProductionSolutionsAppearance = z.infer<typeof productionSolutionsAppearanceSchema>;
export type ProductionSolutionsContent = z.infer<typeof productionSolutionsContentSchema>;

export const DEFAULT_PRODUCTION_SOLUTIONS_CONTENT: ProductionSolutionsContent = {
  enabled: true,
  eyebrow: "04 / COMPLETE PRODUCTION SOLUTIONS",
  title: "Complete Production Solutions",
  subtitle: "Integrated Automation. Seamless Production. Greater Efficiency.",
  description: "Explore our complete production solutions, integrating advanced machinery, intelligent handling and automated processes to streamline your manufacturing operations.",
  ctaLabel: "Talk to Our Engineers",
  ctaHref: "/contact",
  autoplayEnabled: false,
  autoplayInterval: 7_000,
  animationEnabled: true,
  appearance: {
    backgroundColor: "#F3F5F7",
    surfaceColor: "#FFFFFF",
    textColor: "#20242A",
    mutedTextColor: "#707780",
    accentColor: "#80C900",
    annotationBackgroundColor: "#595E66",
    annotationTextColor: "#FFFFFF",
    borderColor: "#D9DDE1",
    maxWidth: 1680,
    paddingY: 112,
    stageRadius: 6,
    eyebrowSize: 14,
    titleSize: 60,
    titleWeight: 700,
    subtitleSize: 24,
    descriptionSize: 21,
    annotationSize: 12,
    navigationSize: 14,
    animationDuration: 320,
  },
  solutions: [
    {
      id: "automated-shearing-line",
      enabled: true,
      status: "published",
      order: 0,
      number: "01",
      title: "Automated Shearing Line Solution",
      titleZh: "自动剪切生产线解决方案",
      navLabel: "Automated Shearing",
      description: "From coil handling to finished sheets, a synchronized line for accurate, efficient shearing.",
      descriptionZh: "从卷料处理到成品板材，实现精准高效剪切的同步化生产线。",
      image: "/_optimized/products/production-solutions/automated-shearing-line.webp",
      imageAlt: "ZYRON automated shearing line with decoiler, leveling, feeding, CNC shearing, conveying and stacking systems.",
      annotations: [
        { id: "decoiler", enabled: true, order: 0, label: "Decoiler / Uncoiler", labelZh: "开卷机", labelX: 7.5, labelY: 21, lineStartX: 7.5, lineStartY: 28, anchorX: 7.5, anchorY: 43 },
        { id: "leveling-machine", enabled: true, order: 1, label: "Leveling Machine", labelZh: "校平机", labelX: 22, labelY: 21, lineStartX: 22, lineStartY: 28, anchorX: 22, anchorY: 48 },
        { id: "automatic-feeding-unit", enabled: true, order: 2, label: "Automatic Feeding Unit", labelZh: "自动送料单元", labelX: 36, labelY: 21, lineStartX: 36, lineStartY: 28, anchorX: 36, anchorY: 51 },
        { id: "cnc-shearing-machine", enabled: true, order: 3, label: "CNC Shearing Machine", labelZh: "数控剪板机", labelX: 55, labelY: 21, lineStartX: 55, lineStartY: 28, anchorX: 55, anchorY: 42 },
        { id: "conveyor-platform", enabled: true, order: 4, label: "Conveyor Platform", labelZh: "输送平台", labelX: 72, labelY: 21, lineStartX: 72, lineStartY: 28, anchorX: 72, anchorY: 58 },
        { id: "automatic-stacking-unit", enabled: true, order: 5, label: "Automatic Stacking Unit", labelZh: "自动码垛单元", labelX: 91, labelY: 21, lineStartX: 91, lineStartY: 28, anchorX: 91, anchorY: 42 },
      ],
    },
    {
      id: "automated-bending",
      enabled: true,
      status: "published",
      order: 1,
      number: "02",
      title: "Automated Bending Solution",
      titleZh: "自动折弯解决方案",
      navLabel: "Automated Bending",
      description: "An integrated bending cell combining automatic loading, precise positioning, CNC hydraulic bending, robotic handling and finished-part stacking.",
      descriptionZh: "集自动上料、精准定位、数控液压折弯、机器人搬运及成品码垛于一体的折弯单元。",
      image: "/_optimized/products/production-solutions/automated-bending.webp",
      imageAlt: "ZYRON automated bending cell with sheet loading, positioning, CNC press brake, robotic handling, flipping and stacking.",
      annotations: [
        { id: "sheet-loading", enabled: true, order: 0, label: "Automatic Sheet Loading", labelZh: "自动上料", labelX: 10, labelY: 12, lineStartX: 10, lineStartY: 20, anchorX: 10, anchorY: 43 },
        { id: "sheet-positioning", enabled: true, order: 1, label: "Sheet Positioning", labelZh: "板材定位", labelX: 27, labelY: 12, lineStartX: 27, lineStartY: 20, anchorX: 27, anchorY: 47 },
        { id: "cnc-hydraulic-bending", enabled: true, order: 2, label: "CNC Hydraulic Bending", labelZh: "数控液压折弯", labelX: 45, labelY: 12, lineStartX: 45, lineStartY: 20, anchorX: 45, anchorY: 35 },
        { id: "robotic-handling", enabled: true, order: 3, label: "Robotic Handling", labelZh: "机器人上下料", labelX: 64, labelY: 12, lineStartX: 64, lineStartY: 20, anchorX: 64, anchorY: 35 },
        { id: "automatic-flipping", enabled: true, order: 4, label: "Automatic Flipping", labelZh: "自动翻转", labelX: 78, labelY: 12, lineStartX: 78, lineStartY: 20, anchorX: 78, anchorY: 48 },
        { id: "finished-part-stacking", enabled: true, order: 5, label: "Finished Part Stacking", labelZh: "成品码垛", labelX: 92, labelY: 12, lineStartX: 92, lineStartY: 20, anchorX: 92, anchorY: 31 },
      ],
    },
    {
      id: "automated-laser-cutting",
      enabled: true,
      status: "published",
      order: 2,
      number: "03",
      title: "Automated Laser Cutting Solution",
      titleZh: "自动激光切割解决方案",
      navLabel: "Automated Laser Cutting",
      description: "A flexible manufacturing system integrating automatic storage, laser cutting, unloading, intelligent sorting and automatic palletizing.",
      descriptionZh: "集自动存储、激光切割、下料、智能分拣及自动码垛于一体的柔性制造系统。",
      image: "/_optimized/products/production-solutions/automated-laser-cutting.webp",
      imageAlt: "ZYRON automated laser cutting flexible manufacturing system with storage, loading, cutting, sorting and palletizing equipment.",
      annotations: [
        { id: "storage-tower", enabled: true, order: 0, label: "Storage Tower", labelZh: "自动储料塔", labelX: 6, labelY: 9, lineStartX: 6, lineStartY: 18, anchorX: 7.5, anchorY: 33 },
        { id: "vacuum-loader", enabled: true, order: 1, label: "Vacuum Loader", labelZh: "真空上料机", labelX: 18, labelY: 9, lineStartX: 18, lineStartY: 18, anchorX: 18.5, anchorY: 44 },
        { id: "double-sheet-detection", enabled: true, order: 2, label: "Double Sheet Detection", labelZh: "双张检测", labelX: 28, labelY: 9, lineStartX: 28, lineStartY: 18, anchorX: 28, anchorY: 48 },
        { id: "exchange-table", enabled: true, order: 3, label: "Exchange Table", labelZh: "交换工作台", labelX: 36, labelY: 9, lineStartX: 36, lineStartY: 18, anchorX: 36, anchorY: 53 },
        { id: "laser-cutting-machine", enabled: true, order: 4, label: "Laser Cutting Machine", labelZh: "激光切割主机", labelX: 49, labelY: 9, lineStartX: 49, lineStartY: 18, anchorX: 49.5, anchorY: 46 },
        { id: "automatic-unloader", enabled: true, order: 5, label: "Automatic Unloader", labelZh: "自动下料机", labelX: 62, labelY: 9, lineStartX: 62, lineStartY: 18, anchorX: 62, anchorY: 54 },
        { id: "skeleton-separator", enabled: true, order: 6, label: "Skeleton Separator", labelZh: "骨架分离机", labelX: 72, labelY: 9, lineStartX: 72, lineStartY: 18, anchorX: 72, anchorY: 49 },
        { id: "robotic-sorting", enabled: true, order: 7, label: "Robotic Sorting", labelZh: "机器人分拣", labelX: 83, labelY: 9, lineStartX: 83, lineStartY: 18, anchorX: 83.5, anchorY: 45 },
        { id: "automatic-palletizer", enabled: true, order: 8, label: "Automatic Palletizer", labelZh: "自动码垛机", labelX: 95, labelY: 9, lineStartX: 95, lineStartY: 18, anchorX: 95, anchorY: 38 },
      ],
    },
    {
      id: "automated-plate-rolling",
      enabled: true,
      status: "published",
      order: 3,
      number: "04",
      title: "Automated Plate Rolling & Welding Solution",
      titleZh: "自动卷板及焊接解决方案",
      navLabel: "Automated Plate Rolling",
      description: "An integrated production line connecting material storage, automatic alignment, CNC four-roll forming, cylinder transfer and longitudinal seam welding.",
      descriptionZh: "连接板材存储、自动对中、数控四辊成形、圆筒转运及纵缝焊接的一体化生产线。",
      image: "/_optimized/products/production-solutions/automated-plate-rolling-welding.webp",
      imageAlt: "ZYRON automated plate rolling and welding line with storage, loading, four-roll forming, transfer and seam welding systems.",
      annotations: [
        { id: "material-storage", enabled: true, order: 0, label: "Automatic Material Storage", labelZh: "自动储料系统", labelX: 7, labelY: 24, lineStartX: 7, lineStartY: 32, anchorX: 7, anchorY: 42 },
        { id: "loading-alignment", enabled: true, order: 1, label: "Automatic Loading & Alignment", labelZh: "自动上料及对中", labelX: 19, labelY: 24, lineStartX: 19, lineStartY: 32, anchorX: 19, anchorY: 51 },
        { id: "four-roll", enabled: true, order: 2, label: "CNC 4-Roll Plate Rolling Machine", labelZh: "CNC四辊卷板机", labelX: 33, labelY: 24, lineStartX: 33, lineStartY: 32, anchorX: 33, anchorY: 45 },
        { id: "unloading-system", enabled: true, order: 3, label: "Automatic Unloading System", labelZh: "自动卸料系统", labelX: 46, labelY: 24, lineStartX: 46, lineStartY: 32, anchorX: 46, anchorY: 52 },
        { id: "support-conveyor", enabled: true, order: 4, label: "Hydraulic Support & Roller Conveyor", labelZh: "液压支撑及滚轮输送", labelX: 57, labelY: 24, lineStartX: 57, lineStartY: 32, anchorX: 57, anchorY: 52 },
        { id: "cylinder-transfer", enabled: true, order: 5, label: "Automatic Cylinder Transfer", labelZh: "圆筒自动转运", labelX: 69, labelY: 24, lineStartX: 69, lineStartY: 32, anchorX: 69, anchorY: 52 },
        { id: "seam-welding", enabled: true, order: 6, label: "Automatic Longitudinal Seam Welding", labelZh: "自动纵缝焊接", labelX: 81, labelY: 24, lineStartX: 81, lineStartY: 32, anchorX: 81, anchorY: 47 },
        { id: "production-management", enabled: true, order: 7, label: "Intelligent Production Management System", labelZh: "智能生产管理系统", labelX: 93, labelY: 24, lineStartX: 93, lineStartY: 32, anchorX: 93, anchorY: 45 },
      ],
    },
    {
      id: "automated-stamping",
      enabled: true,
      status: "published",
      order: 4,
      number: "05",
      title: "Automated Stamping Solution",
      titleZh: "自动冲压解决方案",
      navLabel: "Automated Stamping",
      description: "A continuous coil-fed stamping process integrating uncoiling, leveling, servo feeding, stamping, scrap collection and automatic stacking.",
      descriptionZh: "集开卷、校平、伺服送料、连续冲压、废料收集及自动码垛于一体的卷料冲压流程。",
      image: "/_optimized/products/production-solutions/automated-stamping.webp",
      imageAlt: "ZYRON automated stamping line with uncoiling, leveling, servo feeding, continuous stamping, separation and stacking systems.",
      annotations: [
        { id: "uncoiling", enabled: true, order: 0, label: "Uncoiling", labelZh: "开卷", labelX: 8, labelY: 21, lineStartX: 8, lineStartY: 29, anchorX: 8, anchorY: 49 },
        { id: "leveling", enabled: true, order: 1, label: "Leveling", labelZh: "校平", labelX: 22, labelY: 21, lineStartX: 22, lineStartY: 29, anchorX: 22, anchorY: 52 },
        { id: "servo-feeding", enabled: true, order: 2, label: "Servo Feeding", labelZh: "伺服送料", labelX: 36, labelY: 21, lineStartX: 36, lineStartY: 29, anchorX: 36, anchorY: 56 },
        { id: "continuous-stamping", enabled: true, order: 3, label: "Continuous Stamping", labelZh: "连续冲压", labelX: 50, labelY: 21, lineStartX: 50, lineStartY: 29, anchorX: 50, anchorY: 42 },
        { id: "scrap-collection", enabled: true, order: 4, label: "Scrap Collection", labelZh: "废料收集", labelX: 65, labelY: 21, lineStartX: 65, lineStartY: 29, anchorX: 65, anchorY: 56 },
        { id: "product-separation", enabled: true, order: 5, label: "Product Separation", labelZh: "产品分离", labelX: 78, labelY: 21, lineStartX: 78, lineStartY: 29, anchorX: 78, anchorY: 57 },
        { id: "automatic-stacking", enabled: true, order: 6, label: "Automatic Stacking", labelZh: "自动码垛", labelX: 92, labelY: 21, lineStartX: 92, lineStartY: 29, anchorX: 92, anchorY: 48 },
      ],
    },
    {
      id: "automated-shredding",
      enabled: true,
      status: "published",
      order: 5,
      number: "06",
      title: "Automated Shredding Solution",
      titleZh: "自动破碎解决方案",
      navLabel: "Automated Shredding",
      description: "A complete plastic shredding and recycling process from raw material feeding and conveying to shredding, screening, metal separation and downstream processing.",
      descriptionZh: "从原料上料、输送到破碎、筛分、金属分离及后续处理的完整塑料回收流程。",
      image: "/_optimized/products/production-solutions/automated-shredding.webp",
      imageAlt: "ZYRON automated shredding and recycling line with feeding, conveying, shredding, screening, separation, collection and pelletizing equipment.",
      annotations: [
        { id: "raw-material-feeding", enabled: true, order: 0, label: "Raw Material Feeding", labelZh: "塑料原料上料", labelX: 7.5, labelY: 21, lineStartX: 7.5, lineStartY: 29, anchorX: 7.5, anchorY: 45 },
        { id: "automatic-conveying", enabled: true, order: 1, label: "Automatic Conveying", labelZh: "自动输送", labelX: 19, labelY: 21, lineStartX: 19, lineStartY: 29, anchorX: 19, anchorY: 57 },
        { id: "plastic-shredding", enabled: true, order: 2, label: "Plastic Shredding", labelZh: "塑料撕碎", labelX: 30.5, labelY: 21, lineStartX: 30.5, lineStartY: 29, anchorX: 30.5, anchorY: 46 },
        { id: "automatic-screening", enabled: true, order: 3, label: "Automatic Screening", labelZh: "自动筛分", labelX: 42, labelY: 21, lineStartX: 42, lineStartY: 29, anchorX: 42, anchorY: 53 },
        { id: "secondary-crushing", enabled: true, order: 4, label: "Secondary Crushing (Optional)", labelZh: "二次粉碎（按需）", labelX: 53, labelY: 21, lineStartX: 53, lineStartY: 29, anchorX: 53, anchorY: 55 },
        { id: "metal-separation", enabled: true, order: 5, label: "Metal Impurity Separation", labelZh: "金属杂质分离", labelX: 65, labelY: 21, lineStartX: 65, lineStartY: 29, anchorX: 65, anchorY: 49 },
        { id: "collection", enabled: true, order: 6, label: "Collection", labelZh: "收集", labelX: 76, labelY: 21, lineStartX: 76, lineStartY: 29, anchorX: 76, anchorY: 45 },
        { id: "washing-pelletizing", enabled: true, order: 7, label: "Washing & Pelletizing", labelZh: "后续清洗及造粒", labelX: 90, labelY: 21, lineStartX: 90, lineStartY: 29, anchorX: 90, anchorY: 52 },
      ],
    },
  ],
};

export function normalizeProductionSolutionsContent(
  content: ProductionSolutionsContent,
): ProductionSolutionsContent {
  return {
    ...content,
    solutions: [...content.solutions]
      .sort((left, right) => left.order - right.order)
      .map((solution, solutionIndex) => ({
        ...solution,
        order: solutionIndex,
        annotations: solution.annotations
          .filter((annotation) => !(solution.id === "automated-laser-cutting" && annotation.id === "fms-control-system"))
          .sort((left, right) => left.order - right.order)
          .map((annotation, annotationIndex) => ({ ...annotation, order: annotationIndex })),
      })),
  };
}

export function ensureProductionSolutionsNode(document: PageDocument): PageDocument {
  const existingNode = document.nodes.find((node) => node.type === "PRODUCT_PRODUCTION_SOLUTIONS" as PageNode["type"]);
  if (existingNode) {
    const parsed = productionSolutionsContentSchema.safeParse(existingNode.content);
    if (!parsed.success) return document;
    return {
      ...document,
      nodes: document.nodes.map((node) => node.id === existingNode.id
        ? {
            ...node,
            content: structuredClone(normalizeProductionSolutionsContent(parsed.data)) as PageNode["content"],
          }
        : node),
    };
  }
  return {
    ...document,
    nodes: [
      ...document.nodes,
      {
        id: "products-production-solutions",
        type: "PRODUCT_PRODUCTION_SOLUTIONS" as PageNode["type"],
        placement: "REPLACE_LEGACY",
        content: structuredClone(DEFAULT_PRODUCTION_SOLUTIONS_CONTENT) as PageNode["content"],
      },
    ],
  };
}
