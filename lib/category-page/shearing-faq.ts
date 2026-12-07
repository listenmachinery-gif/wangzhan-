import { categoryFaqContentSchema } from "@/lib/category-page/schemas";
import type { CategoryFaqContent } from "@/lib/category-page/types";
import type { CategoryFaqPublicContent } from "@/components/category-page/CategoryFaqExplorer";
import { upgradeLaserFaqContent } from "@/lib/category-page/laser-faq-document";

type LegacyFaqContent = {
  enabled?: boolean;
  anchorId?: string;
  navigationLabel?: string;
  showInNavigation?: boolean;
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: Array<{ id?: string; question?: string; answer?: string; visible?: boolean }>;
  expandLabel?: string;
  collapseLabel?: string;
  askLabel?: string;
  askHref?: string;
};

export function upgradeCategoryFaqContent(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const content = value as LegacyFaqContent & { categories?: unknown };
  if (Array.isArray(content.categories)) return content;
  if (!Array.isArray(content.items)) return content;

  return {
    enabled: content.enabled ?? true,
    anchorId: content.anchorId ?? "faq",
    navigationLabel: content.navigationLabel ?? "FAQ",
    showInNavigation: content.showInNavigation ?? true,
    eyebrow: content.eyebrow ?? "TECHNICAL FAQ",
    title: content.title ?? "Frequently Asked Questions",
    subtitle: "Engineering Knowledge. Informed Decisions.",
    description: content.description ?? "",
    searchPlaceholder: "Search technical questions...",
    defaultOpenItem: content.items[0]?.id ?? "",
    expandLabel: content.expandLabel ?? "Expand All",
    collapseLabel: content.collapseLabel ?? "Collapse All",
    noResultsLabel: "No matching questions found.",
    resultSingularLabel: "question",
    resultPluralLabel: "questions",
    categories: [{
      id: "general",
      order: 1,
      title: "General Questions",
      enabled: true,
      items: content.items.map((item, index) => ({
        id: item.id || `faq-${index + 1}`,
        order: index + 1,
        question: item.question ?? "Question",
        answer: item.answer ?? "Answer",
        keywords: [],
        enabled: item.visible ?? true,
        internalNote: "",
        relatedLabel: "",
        relatedHref: "",
      })),
    }],
    cta: {
      heading: "Need a more specific answer?",
      description: "Discuss your production requirements with our engineering team.",
      primaryLabel: content.askLabel ?? "Talk to an Engineer",
      primaryHref: content.askHref ?? "#get-a-quote",
      secondaryLabel: "Find Your Machine",
      secondaryHref: "#product-range",
    },
  } satisfies CategoryFaqContent;
}

export function parseCategoryFaqContent(value: unknown) {
  return categoryFaqContentSchema.safeParse(upgradeLaserFaqContent(upgradeCategoryFaqContent(value)));
}

export function toPublicCategoryFaqContent(content: CategoryFaqContent): CategoryFaqPublicContent {
  return {
    ...content,
    categories: content.categories.map((category) => ({
      ...category,
      items: category.items.map((item) => ({
        id: item.id,
        order: item.order,
        question: item.question,
        answer: item.answer,
        keywords: item.keywords,
        enabled: item.enabled,
        relatedLabel: item.relatedLabel,
        relatedHref: item.relatedHref,
      })),
    })),
  };
}
