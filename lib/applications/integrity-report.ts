import type { ApplicationsDataset } from "@/lib/applications/dataset-schema";
import { buildApplicationsImportPlan } from "@/lib/applications/import-plan";

export interface ApplicationsReconciliationReport {
  dataset: string;
  version: string;
  sourceHash: string;
  valid: boolean;
  totals: {
    industries: number;
    sourceProducts: number;
    canonicalProducts: number;
    processes: number;
    processSteps: number;
    equipmentCandidates: number;
  };
  industries: Array<{
    id: string;
    nameEn: string;
    products: number;
    steps: number;
    equipmentCandidates: number;
  }>;
  processCodes: string[];
  orphans: string[];
}

export function reconcileApplicationsDataset(dataset: ApplicationsDataset): ApplicationsReconciliationReport {
  const plan = buildApplicationsImportPlan(dataset);
  const industryByProductId = new Map(dataset.products.map((product) => [product.product_id, product.industry_id]));
  const stepsByIndustry = new Map<string, number>();
  const candidatesByIndustry = new Map<string, number>();

  for (const step of dataset.product_process_steps) {
    const industryId = industryByProductId.get(step.product_id)!;
    stepsByIndustry.set(industryId, (stepsByIndustry.get(industryId) ?? 0) + 1);
  }
  for (const candidate of dataset.process_equipment_candidates) {
    const industryId = industryByProductId.get(candidate.product_id)!;
    candidatesByIndustry.set(industryId, (candidatesByIndustry.get(industryId) ?? 0) + 1);
  }

  const industries = dataset.industries.map((industry) => ({
    id: industry.industry_id,
    nameEn: industry.name_en,
    products: dataset.products.filter((product) => product.industry_id === industry.industry_id).length,
    steps: stepsByIndustry.get(industry.industry_id) ?? 0,
    equipmentCandidates: candidatesByIndustry.get(industry.industry_id) ?? 0,
  }));
  const totals = plan.report.counts;
  const reconciled = {
    products: industries.reduce((sum, row) => sum + row.products, 0),
    steps: industries.reduce((sum, row) => sum + row.steps, 0),
    candidates: industries.reduce((sum, row) => sum + row.equipmentCandidates, 0),
  };
  const orphans = [...plan.report.orphans];
  if (reconciled.products !== totals.sourceProducts) orphans.push("Industry product totals do not reconcile");
  if (reconciled.steps !== totals.processSteps) orphans.push("Industry process-step totals do not reconcile");
  if (reconciled.candidates !== totals.equipmentCandidates) orphans.push("Industry equipment-candidate totals do not reconcile");

  return {
    dataset: dataset.metadata.dataset,
    version: dataset.metadata.version,
    sourceHash: plan.sourceHash,
    valid: orphans.length === 0,
    totals,
    industries,
    processCodes: plan.processes.map((process) => process.code),
    orphans,
  };
}
