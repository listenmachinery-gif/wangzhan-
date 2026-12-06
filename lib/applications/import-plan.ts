import { createHash } from "node:crypto";

import type {
  ApplicationsDataset,
  ApplicationsEquipmentCandidateSource,
  ApplicationsIndustrySource,
  ApplicationsProcessSource,
  ApplicationsProcessStepSource,
  ApplicationsProductSource,
} from "@/lib/applications/dataset-schema";

type SourceRecord = Record<string, unknown>;

export interface ApplicationsIntegrityReport {
  sourceVersion: string;
  sourceHash: string;
  counts: {
    industries: number;
    sourceProducts: number;
    canonicalProducts: number;
    processes: number;
    processSteps: number;
    equipmentCandidates: number;
  };
  orphans: string[];
}

export interface ApplicationsImportPlan {
  sourceVersion: string;
  sourceHash: string;
  report: ApplicationsIntegrityReport;
  industries: Array<{
    id: string;
    sourceIndustryId: string;
    order: number;
    nameZh: string;
    nameEn: string;
    slug: string;
    sourceHash: string;
    sourceData: ApplicationsIndustrySource;
  }>;
  canonicalProducts: Array<{
    id: string;
    nameZh: string;
    nameEn: string;
    slug: string;
    sourceHash: string;
    sourceData: ApplicationsProductSource[];
  }>;
  memberships: Array<{
    id: string;
    sourceProductId: string;
    industryId: string;
    productId: string;
    order: number;
    sourceHash: string;
    sourceData: ApplicationsProductSource;
  }>;
  processes: Array<{
    id: string;
    code: string;
    order: number;
    nameZh: string;
    nameEn: string;
    sourceHash: string;
    sourceData: ApplicationsProcessSource;
  }>;
  processSteps: Array<{
    id: string;
    sourceStepId: string;
    membershipId: string;
    processId: string;
    sourceHash: string;
    sourceData: ApplicationsProcessStepSource;
  }>;
  equipmentCandidates: Array<{
    id: string;
    sourceLinkId: string;
    stepId: string;
    membershipId: string;
    sourceHash: string;
    sourceData: ApplicationsEquipmentCandidateSource;
  }>;
}

function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as SourceRecord)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, child]) => [key, stableValue(child)]),
    );
  }
  return value;
}

export function sourceHash(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(stableValue(value))).digest("hex");
}

function normalizedProductName(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en-US")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function slugify(value: string): string {
  return normalizedProductName(value).replace(/\s+/g, "-");
}

function canonicalProductId(normalizedName: string): string {
  return `APP-CANON-${sourceHash(normalizedName).slice(0, 12).toUpperCase()}`;
}

function assertUnique<T>(rows: T[], getId: (row: T) => string, label: string): void {
  const seen = new Set<string>();
  for (const row of rows) {
    const id = getId(row);
    if (seen.has(id)) throw new Error(`Duplicate ${label} ${id}`);
    seen.add(id);
  }
}

function assertMetadataCounts(dataset: ApplicationsDataset): void {
  const expected = dataset.metadata;
  const comparisons: Array<[string, number, number]> = [
    ["industry_count", expected.industry_count, dataset.industries.length],
    ["product_count", expected.product_count, dataset.products.length],
    ["process_type_count", expected.process_type_count, dataset.process_catalog.length],
    ["step_option_count", expected.step_option_count, dataset.product_process_steps.length],
    ["equipment_candidate_links", expected.equipment_candidate_links, dataset.process_equipment_candidates.length],
  ];

  for (const [field, declared, actual] of comparisons) {
    if (declared !== actual) throw new Error(`Metadata ${field} declares ${declared}, found ${actual}`);
  }
}

export function buildApplicationsImportPlan(dataset: ApplicationsDataset): ApplicationsImportPlan {
  assertUnique(dataset.industries, (row) => row.industry_id, "industry_id");
  assertUnique(dataset.products, (row) => row.product_id, "product_id");
  assertUnique(dataset.process_catalog, (row) => row.process_code, "process_code");
  assertUnique(dataset.product_process_steps, (row) => row.step_id, "step_id");
  assertUnique(dataset.process_equipment_candidates, (row) => row.link_id, "link_id");
  assertMetadataCounts(dataset);

  const industriesById = new Map(dataset.industries.map((row) => [row.industry_id, row]));
  const productsById = new Map(dataset.products.map((row) => [row.product_id, row]));
  const processesByCode = new Map(dataset.process_catalog.map((row) => [row.process_code, row]));
  const stepsById = new Map(dataset.product_process_steps.map((row) => [row.step_id, row]));

  for (const product of dataset.products) {
    if (!industriesById.has(product.industry_id)) {
      throw new Error(`Product ${product.product_id} references unknown industry ${product.industry_id}`);
    }
  }

  for (const step of dataset.product_process_steps) {
    if (!productsById.has(step.product_id)) {
      throw new Error(`Step ${step.step_id} references unknown product ${step.product_id}`);
    }
    if (!processesByCode.has(step.process_code)) {
      throw new Error(`Step ${step.step_id} references unknown process ${step.process_code}`);
    }
  }

  for (const candidate of dataset.process_equipment_candidates) {
    const step = stepsById.get(candidate.step_id);
    if (!step) throw new Error(`Candidate ${candidate.link_id} references unknown step ${candidate.step_id}`);
    if (!productsById.has(candidate.product_id)) {
      throw new Error(`Candidate ${candidate.link_id} references unknown product ${candidate.product_id}`);
    }
    if (!processesByCode.has(candidate.process_code)) {
      throw new Error(`Candidate ${candidate.link_id} references unknown process ${candidate.process_code}`);
    }
    if (step.product_id !== candidate.product_id) {
      throw new Error(`Candidate ${candidate.link_id} product ${candidate.product_id} does not match step ${candidate.step_id}`);
    }
    if (step.process_code !== candidate.process_code) {
      throw new Error(`Candidate ${candidate.link_id} process ${candidate.process_code} does not match step ${candidate.step_id}`);
    }
  }

  const groupedProducts = new Map<string, ApplicationsProductSource[]>();
  for (const product of dataset.products) {
    const key = normalizedProductName(product.name_en);
    const group = groupedProducts.get(key) ?? [];
    group.push(product);
    groupedProducts.set(key, group);
  }

  const canonicalProducts = Array.from(groupedProducts, ([normalizedName, sources]) => ({
    id: canonicalProductId(normalizedName),
    nameZh: sources[0].name_zh,
    nameEn: sources[0].name_en,
    slug: slugify(sources[0].name_en),
    sourceHash: sourceHash(sources),
    sourceData: sources,
  }));
  const canonicalByName = new Map(
    canonicalProducts.map((product) => [normalizedProductName(product.nameEn), product]),
  );

  const datasetHash = sourceHash(dataset);
  const industries = dataset.industries.map((row) => ({
    id: row.industry_id,
    sourceIndustryId: row.industry_id,
    order: row.order,
    nameZh: row.name_zh,
    nameEn: row.name_en,
    slug: row.slug,
    sourceHash: sourceHash(row),
    sourceData: row,
  }));
  const memberships = dataset.products.map((row, index) => ({
    id: row.product_id,
    sourceProductId: row.product_id,
    industryId: row.industry_id,
    productId: canonicalByName.get(normalizedProductName(row.name_en))!.id,
    order: index + 1,
    sourceHash: sourceHash(row),
    sourceData: row,
  }));
  const processes = dataset.process_catalog.map((row, index) => ({
    id: row.process_code,
    code: row.process_code,
    order: index + 1,
    nameZh: row.process_zh,
    nameEn: row.process_en,
    sourceHash: sourceHash(row),
    sourceData: row,
  }));
  const processSteps = dataset.product_process_steps.map((row) => ({
    id: row.step_id,
    sourceStepId: row.step_id,
    membershipId: row.product_id,
    processId: row.process_code,
    sourceHash: sourceHash(row),
    sourceData: row,
  }));
  const equipmentCandidates = dataset.process_equipment_candidates.map((row) => ({
    id: row.link_id,
    sourceLinkId: row.link_id,
    stepId: row.step_id,
    membershipId: row.product_id,
    sourceHash: sourceHash(row),
    sourceData: row,
  }));

  const report: ApplicationsIntegrityReport = {
    sourceVersion: dataset.metadata.version,
    sourceHash: datasetHash,
    counts: {
      industries: industries.length,
      sourceProducts: memberships.length,
      canonicalProducts: canonicalProducts.length,
      processes: processes.length,
      processSteps: processSteps.length,
      equipmentCandidates: equipmentCandidates.length,
    },
    orphans: [],
  };

  return {
    sourceVersion: dataset.metadata.version,
    sourceHash: datasetHash,
    report,
    industries,
    canonicalProducts,
    memberships,
    processes,
    processSteps,
    equipmentCandidates,
  };
}
