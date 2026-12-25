import { CategoryStickyNav } from "@/components/category-page/CategoryInteractive";
import { CoreComponentShowcase } from "@/components/category-page/CoreComponentShowcase";
import { CategoryAccessoriesSection, CategoryAdvantagesSection, CategoryApplicationsSection, CategoryComparisonSection, CategorySelectionGuideSection } from "@/components/category-page/sections/ContentSections";
import { CategoryHeroSection, CategoryOverviewSection, CategoryProductSeriesSection } from "@/components/category-page/sections/PrimarySections";
import { CategoryFaqSection, CategoryGlobalStoriesSection, CategoryInquirySection, CategoryResourcesSection } from "@/components/category-page/sections/TrustSections";
import { CategoryShearingSelectorSection } from "@/components/category-page/sections/SelectorSection";
import { CATEGORY_PAGE_COMPONENT_TYPES, categoryAccessoriesContentSchema, categoryAdvantagesContentSchema, categoryApplicationsContentSchema, categoryComparisonContentSchema, categoryCoreComponentShowcaseContentSchema, categoryGlobalStoriesContentSchema, categoryHeroContentSchema, categoryInquiryContentSchema, categoryOverviewContentSchema, categoryProductSeriesContentSchema, categoryResourcesContentSchema, categorySelectionGuideContentSchema, categoryShearingSelectorContentSchema, categoryStickyNavContentSchema, type CategoryPageComponentType } from "@/lib/category-page/schemas";
import type { CategoryPageRenderContext } from "@/lib/category-page/context";
import { upgradeShearingOverviewContent } from "@/lib/category-page/shearing-overview";
import { upgradeLaserOverviewContent } from "@/lib/category-page/laser-overview";
import { upgradeShearingComparisonContent } from "@/lib/category-page/shearing-comparison";
import { upgradeLaserComparisonContent } from "@/lib/category-page/laser-comparison";
import { upgradeShearingProductRangeContent } from "@/lib/category-page/shearing-product-range";
import { upgradeLaserProductRangeContent } from "@/lib/category-page/laser-product-range";
import { upgradeLaserPowerSelectorContent } from "@/lib/category-page/laser-power-calculator";
import { parseCategoryFaqContent } from "@/lib/category-page/shearing-faq";
import type { PageDocument, PageNode } from "@/lib/page-builder/schema";

const categoryTypes = new Set<string>(CATEGORY_PAGE_COMPONENT_TYPES);

type NavigationMeta = {
  enabled: boolean;
  anchorId: string;
  navigationLabel: string;
  showInNavigation: boolean;
};

function parseNavigationMeta(node: PageNode): NavigationMeta | null {
  if (!categoryTypes.has(node.type) || typeof node.content !== "object" || node.content === null || Array.isArray(node.content)) return null;
  const content = node.content as Record<string, unknown>;
  if (typeof content.enabled !== "boolean" || typeof content.anchorId !== "string" || typeof content.navigationLabel !== "string" || typeof content.showInNavigation !== "boolean") return null;
  return { enabled: content.enabled, anchorId: content.anchorId, navigationLabel: content.navigationLabel, showInNavigation: content.showInNavigation };
}

function renderCategoryNode(node: PageNode, context: CategoryPageRenderContext) {
  switch (node.type as CategoryPageComponentType) {
    case "CATEGORY_HERO": {
      const content = categoryHeroContentSchema.safeParse(node.content);
      return content.success ? <CategoryHeroSection key={node.id} node={node} content={content.data} responsiveMedia={context.category.slug === "bending-machines"} /> : null;
    }
    case "CATEGORY_STICKY_NAV":
      return null;
    case "CATEGORY_OVERVIEW": {
      const content = categoryOverviewContentSchema.safeParse(upgradeLaserOverviewContent(upgradeShearingOverviewContent(node.content)));
      return content.success ? <CategoryOverviewSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_PRODUCT_SERIES": {
      const content = categoryProductSeriesContentSchema.safeParse(upgradeLaserProductRangeContent(upgradeShearingProductRangeContent(node.content)));
      return content.success ? <CategoryProductSeriesSection key={node.id} node={node} content={content.data} context={context} /> : null;
    }
    case "CATEGORY_COMPARISON": {
      const content = categoryComparisonContentSchema.safeParse(upgradeLaserComparisonContent(upgradeShearingComparisonContent(node.content)));
      return content.success ? <CategoryComparisonSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_SHEARING_SELECTOR": {
      const content = categoryShearingSelectorContentSchema.safeParse(upgradeLaserPowerSelectorContent(node.content));
      return content.success ? <CategoryShearingSelectorSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_CORE_COMPONENT_SHOWCASE": {
      const content = categoryCoreComponentShowcaseContentSchema.safeParse(node.content);
      return content.success ? <CoreComponentShowcase key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_ADVANTAGES": {
      const content = categoryAdvantagesContentSchema.safeParse(node.content);
      return content.success ? <CategoryAdvantagesSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_APPLICATIONS": {
      const content = categoryApplicationsContentSchema.safeParse(node.content);
      return content.success ? <CategoryApplicationsSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_SELECTION_GUIDE": {
      const content = categorySelectionGuideContentSchema.safeParse(node.content);
      return content.success ? <CategorySelectionGuideSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_ACCESSORIES": {
      const content = categoryAccessoriesContentSchema.safeParse(node.content);
      return content.success ? <CategoryAccessoriesSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_GLOBAL_STORIES": {
      const content = categoryGlobalStoriesContentSchema.safeParse(node.content);
      return content.success ? <CategoryGlobalStoriesSection key={node.id} node={node} content={content.data} context={context} /> : null;
    }
    case "CATEGORY_FAQ": {
      const content = parseCategoryFaqContent(node.content);
      return content.success ? <CategoryFaqSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_RESOURCES": {
      const content = categoryResourcesContentSchema.safeParse(node.content);
      return content.success ? <CategoryResourcesSection key={node.id} node={node} content={content.data} /> : null;
    }
    case "CATEGORY_INQUIRY": {
      const content = categoryInquiryContentSchema.safeParse(node.content);
      return content.success ? <CategoryInquirySection key={node.id} node={node} content={content.data} context={context} /> : null;
    }
    default:
      return null;
  }
}

function CategoryStickyNavigation({ node, nodes }: { node: PageNode; nodes: PageNode[] }) {
  const parsed = categoryStickyNavContentSchema.safeParse(node.content);
  if (!parsed.success) return null;
  const links = nodes.flatMap((candidate) => {
    const meta = parseNavigationMeta(candidate);
    return meta && meta.enabled && meta.showInNavigation && candidate.style?.visible !== false ? [meta] : [];
  });
  return <div data-page-node={node.id} data-category-sticky-navigation className="categoryPageSection sticky z-40 border-b border-neutral-200 bg-white/95 backdrop-blur" style={{ top: parsed.data.stickyOffset }}><CategoryStickyNav links={links.map((link) => ({ anchorId: link.anchorId, label: link.navigationLabel }))} quoteLabel={parsed.data.quoteLabel} stickyOffset={parsed.data.stickyOffset} /></div>;
}

export function CategoryPageRenderer({ document, context }: { document: PageDocument; context: CategoryPageRenderContext }) {
  const visibleNodes = document.nodes.filter((node) => {
    const meta = parseNavigationMeta(node);
    return Boolean(meta?.enabled) && node.style?.visible !== false;
  });
  return <>{visibleNodes.map((node) => node.type === "CATEGORY_STICKY_NAV" ? <CategoryStickyNavigation key={node.id} node={node} nodes={visibleNodes} /> : renderCategoryNode(node, context))}</>;
}
