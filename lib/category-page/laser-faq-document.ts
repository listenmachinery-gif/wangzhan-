import source from "@/data/laser-faq.json";
import { categoryFaqContentSchema } from "@/lib/category-page/schemas";
import type { CategoryFaqContent } from "@/lib/category-page/types";

const LEGACY_LASER_FAQ: CategoryFaqContent = categoryFaqContentSchema.parse({
  enabled: true,
  anchorId: "faq",
  navigationLabel: "FAQ",
  showInNavigation: true,
  eyebrow: "KNOWLEDGE CENTER / FAQ",
  title: "Laser Cutting Machines FAQs",
  subtitle: "Engineering Knowledge. Informed Decisions.",
  description: "Common questions about selecting and applying laser cutting machines.",
  searchPlaceholder: "Search technical questions...",
  defaultOpenItem: "faq-1",
  expandLabel: "Expand All",
  collapseLabel: "Collapse All",
  noResultsLabel: "No matching questions found.",
  resultSingularLabel: "question",
  resultPluralLabel: "questions",
  categories: [{
    id: "general",
    order: 1,
    title: "General Questions",
    enabled: true,
    items: [
      {
        id: "faq-1",
        order: 1,
        question: "How is laser power selected?",
        answer: "Power should be assessed together with material, thickness, required edge quality, throughput and operating cost. Share the full production mix rather than only the thickest plate.",
        keywords: [],
        enabled: true,
        internalNote: "",
        relatedLabel: "",
        relatedHref: "",
      },
      {
        id: "faq-2",
        order: 2,
        question: "Do I need a single table or exchange table?",
        answer: "The decision depends on loading workflow, utilization target, floor space and automation plan. An exchange table can reduce waiting between jobs when the surrounding process supports it.",
        keywords: [],
        enabled: true,
        internalNote: "",
        relatedLabel: "",
        relatedHref: "",
      },
      {
        id: "faq-3",
        order: 3,
        question: "Can sheet and tube processing be combined?",
        answer: "Integrated platforms are available for suitable production needs. Confirm tube profiles, dimensions, lengths and sheet requirements so the practical configuration can be evaluated.",
        keywords: [],
        enabled: true,
        internalNote: "",
        relatedLabel: "",
        relatedHref: "",
      },
    ],
  }],
  cta: {
    heading: "Need a more specific answer?",
    description: "Discuss your production requirements with our engineering team.",
    primaryLabel: "Ask Our Engineers",
    primaryHref: "#get-a-quote",
    secondaryLabel: "Explore Products",
    secondaryHref: "#product-range",
  },
});

const PRODUCTION_LEGACY_LASER_FAQ: CategoryFaqContent = categoryFaqContentSchema.parse({
  ...LEGACY_LASER_FAQ,
  title: "Fiber Laser Cutting Machine Series FAQs",
  description: "Common questions about selecting and applying fiber laser cutting machine series.",
});

function structurallyEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
    return left.every((entry, index) => structurallyEqual(entry, right[index]));
  }
  if (!left || !right || typeof left !== "object" || typeof right !== "object") return false;
  const leftRecord = left as Record<string, unknown>;
  const rightRecord = right as Record<string, unknown>;
  const leftKeys = Object.keys(leftRecord);
  const rightKeys = Object.keys(rightRecord);
  if (leftKeys.length !== rightKeys.length || leftKeys.some((key) => !Object.hasOwn(rightRecord, key))) return false;
  return leftKeys.every((key) => structurallyEqual(leftRecord[key], rightRecord[key]));
}

export function createLaserFaqContent(): CategoryFaqContent {
  return categoryFaqContentSchema.parse({
    enabled: true,
    anchorId: "faq",
    navigationLabel: "FAQ",
    showInNavigation: true,
    eyebrow: source.eyebrow,
    title: source.title,
    subtitle: source.subtitle,
    description: source.description,
    searchPlaceholder: source.searchPlaceholder,
    defaultOpenItem: source.categories[0]?.questions[0]?.id ?? "",
    expandLabel: "Expand All",
    collapseLabel: "Collapse All",
    noResultsLabel: "No matching questions found.",
    resultSingularLabel: "question",
    resultPluralLabel: "questions",
    categories: [...source.categories]
      .sort((left, right) => left.order - right.order)
      .map((category) => ({
        id: category.id,
        order: category.order,
        title: category.title,
        enabled: true,
        items: [...category.questions]
          .sort((left, right) => left.order - right.order)
          .map((item) => ({
            id: item.id,
            order: item.order,
            question: item.question,
            answer: item.answer,
            keywords: [],
            enabled: true,
            internalNote: "",
            relatedLabel: "",
            relatedHref: "",
          })),
      })),
    cta: LEGACY_LASER_FAQ.cta,
  });
}

/**
 * Upgrades the generated three-question laser default without reseeding any
 * content that an administrator has edited or already saved in the CMS.
 */
export function upgradeLaserFaqContent(value: unknown): unknown {
  const parsed = categoryFaqContentSchema.safeParse(value);
  if (!parsed.success) return value;
  const isGeneratedLegacy = structurallyEqual(parsed.data, LEGACY_LASER_FAQ)
    || structurallyEqual(parsed.data, PRODUCTION_LEGACY_LASER_FAQ);
  if (!isGeneratedLegacy) return value;
  return createLaserFaqContent();
}
