import { z } from "zod";

const nonEmptyString = z.string().min(1);

const metadataSchema = z.object({
  dataset: nonEmptyString,
  version: nonEmptyString,
  date_created: nonEmptyString,
  industry_count: z.number().int().nonnegative(),
  product_count: z.number().int().nonnegative(),
  process_type_count: z.number().int().nonnegative(),
  step_option_count: z.number().int().nonnegative(),
  equipment_candidate_links: z.number().int().nonnegative(),
  source_type: nonEmptyString,
  limits: z.array(z.string()),
}).strict();

const industrySchema = z.object({
  industry_id: nonEmptyString,
  order: z.number().int().positive(),
  name_zh: nonEmptyString,
  name_en: nonEmptyString,
  slug: nonEmptyString,
  url: nonEmptyString,
  content_status: nonEmptyString,
}).strict();

const productSchema = z.object({
  product_id: nonEmptyString,
  industry_id: nonEmptyString,
  name_zh: nonEmptyString,
  name_en: nonEmptyString,
  slug: nonEmptyString,
  url: nonEmptyString,
  process_route_original: z.string(),
  material: z.string(),
  typical_thickness_mm: z.string(),
  typical_dimensions_mm: z.string(),
  precision_requirement: z.string(),
  primary_seo_keyword: z.string(),
  seo_title: z.string(),
  meta_description: z.string(),
  image_url: z.string(),
  image_alt: z.string(),
  review_status: nonEmptyString,
  source_note: z.string(),
  engineering_note: z.string(),
}).strict();

const processSchema = z.object({
  process_code: nonEmptyString,
  process_zh: nonEmptyString,
  process_en: nonEmptyString,
  equipment_zh: z.string(),
  equipment_en_options: z.array(nonEmptyString),
  notes: z.string(),
}).strict();

const processStepSchema = z.object({
  step_id: nonEmptyString,
  product_id: nonEmptyString,
  stage_order: z.number().int().positive(),
  alternative_group: nonEmptyString,
  alternative_option: z.number().int().positive(),
  process_code: nonEmptyString,
  process_name_zh: nonEmptyString,
  process_name_en: nonEmptyString,
  choice_type: nonEmptyString,
  stage_description: z.string(),
  engineering_review_required: z.boolean(),
}).strict();

const equipmentCandidateSchema = z.object({
  link_id: nonEmptyString,
  step_id: nonEmptyString,
  product_id: nonEmptyString,
  process_code: nonEmptyString,
  equipment_name_en: nonEmptyString,
  relationship: nonEmptyString,
  zyron_model_id: z.string(),
  is_zyron_product: nonEmptyString,
  selection_conditions: z.string(),
  review_required: z.boolean(),
}).strict();

export const applicationsDatasetSchema = z.object({
  metadata: metadataSchema,
  industries: z.array(industrySchema),
  products: z.array(productSchema),
  process_catalog: z.array(processSchema),
  product_process_steps: z.array(processStepSchema),
  process_equipment_candidates: z.array(equipmentCandidateSchema),
}).strict();

export type ApplicationsDataset = z.infer<typeof applicationsDatasetSchema>;
export type ApplicationsIndustrySource = ApplicationsDataset["industries"][number];
export type ApplicationsProductSource = ApplicationsDataset["products"][number];
export type ApplicationsProcessSource = ApplicationsDataset["process_catalog"][number];
export type ApplicationsProcessStepSource = ApplicationsDataset["product_process_steps"][number];
export type ApplicationsEquipmentCandidateSource = ApplicationsDataset["process_equipment_candidates"][number];

export function parseApplicationsDataset(value: unknown): ApplicationsDataset {
  return applicationsDatasetSchema.parse(value);
}
