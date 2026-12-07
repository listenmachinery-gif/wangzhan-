import { z } from "zod";

import {
  categoryAdvantagesContentSchema,
  categoryApplicationsContentSchema,
  categoryAccessoriesContentSchema,
  categoryFaqContentSchema,
  categoryGlobalStoriesContentSchema,
  categoryHeroContentSchema,
  categoryInquiryContentSchema,
  laserPowerCalculatorContentSchema,
  categoryOverviewContentSchema,
  categoryProductSeriesContentSchema,
  categoryComparisonContentSchema,
  categoryCoreComponentShowcaseContentSchema,
  categoryShearingSelectorContentSchema,
  categoryResourcesContentSchema,
  categorySelectionGuideContentSchema,
  categoryStickyNavContentSchema,
} from "@/lib/category-page/schemas";

export type CategoryPageCategory = {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  description: string | null;
  heroImage: string;
  capability: string;
};

export type CategoryPageProduct = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  image: string;
};

export type CategoryShippingHighlight = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  countryCode: string;
  shipmentDate: string;
  equipmentName: string;
  image: string;
  imageAlt: string;
};

export type CategoryHeroContent = z.infer<typeof categoryHeroContentSchema>;
export type CategoryStickyNavContent = z.infer<typeof categoryStickyNavContentSchema>;
export type CategoryOverviewContent = z.infer<typeof categoryOverviewContentSchema>;
export type CategoryProductSeriesContent = z.infer<typeof categoryProductSeriesContentSchema>;
export type CategoryComparisonContent = z.infer<typeof categoryComparisonContentSchema>;
export type LaserPowerCalculatorContent = z.infer<typeof laserPowerCalculatorContentSchema>;
export type CategoryShearingSelectorContent = z.infer<typeof categoryShearingSelectorContentSchema>;
export type CategoryCoreComponentShowcaseContent = z.infer<typeof categoryCoreComponentShowcaseContentSchema>;
export type CategoryAdvantagesContent = z.infer<typeof categoryAdvantagesContentSchema>;
export type CategoryApplicationsContent = z.infer<typeof categoryApplicationsContentSchema>;
export type CategorySelectionGuideContent = z.infer<typeof categorySelectionGuideContentSchema>;
export type CategoryAccessoriesContent = z.infer<typeof categoryAccessoriesContentSchema>;
export type CategoryGlobalStoriesContent = z.infer<typeof categoryGlobalStoriesContentSchema>;
export type CategoryFaqContent = z.infer<typeof categoryFaqContentSchema>;
export type CategoryResourcesContent = z.infer<typeof categoryResourcesContentSchema>;
export type CategoryInquiryContent = z.infer<typeof categoryInquiryContentSchema>;
