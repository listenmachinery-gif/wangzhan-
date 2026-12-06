import type { ApplicationsDataset } from "@/lib/applications/dataset-schema";
import { buildApplicationsImportPlan, type ApplicationsImportPlan } from "@/lib/applications/import-plan";

export type ApplicationsEntityType =
  | "industry"
  | "product"
  | "membership"
  | "process"
  | "step"
  | "candidate";

export interface SourceSnapshot {
  sourceData: unknown;
  sourceHash: string;
  sourceVersion: string;
}

export interface ExistingSourceRecord extends SourceSnapshot {
  id: string;
  editorial?: Readonly<Record<string, unknown>>;
}

export interface IncomingSourceRecord extends SourceSnapshot {
  id: string;
}

export type SourceRecordUpdate = IncomingSourceRecord;

export interface SourceImportChange {
  entityId: string;
  action: "CREATE" | "UPDATE" | "ARCHIVE";
  beforeSource: SourceSnapshot | null;
  afterSource: SourceSnapshot | null;
}

export interface SourceRecordChangePlan {
  creates: IncomingSourceRecord[];
  updates: SourceRecordUpdate[];
  unchanged: string[];
  archives: string[];
  changes: SourceImportChange[];
}

export interface EquipmentCandidateVisibility {
  verificationStatus: "DRAFT" | "VERIFIED" | "DISABLED";
  catalogProductId: string | null;
  catalogModelId: string | null;
}

export interface ApplicationsImportDatabase {
  readSourceRecords(entityType: ApplicationsEntityType): Promise<ExistingSourceRecord[]>;
  applyImport(input: {
    datasetName: string;
    plan: ApplicationsImportPlan;
    changes: Record<ApplicationsEntityType, SourceRecordChangePlan>;
  }): Promise<{ batchId: string }>;
}

export interface ApplicationsImportResult {
  write: boolean;
  batchId: string | null;
  report: ApplicationsImportPlan["report"];
  changes: Record<ApplicationsEntityType, {
    create: number;
    update: number;
    unchanged: number;
    archive: number;
  }>;
}

function snapshot(record: SourceSnapshot): SourceSnapshot {
  return {
    sourceData: record.sourceData,
    sourceHash: record.sourceHash,
    sourceVersion: record.sourceVersion,
  };
}

export function planSourceRecordChanges(
  existing: readonly ExistingSourceRecord[],
  incoming: readonly IncomingSourceRecord[],
): SourceRecordChangePlan {
  const existingById = new Map(existing.map((record) => [record.id, record]));
  const incomingIds = new Set(incoming.map((record) => record.id));
  const creates: IncomingSourceRecord[] = [];
  const updates: SourceRecordUpdate[] = [];
  const unchanged: string[] = [];
  const archives: string[] = [];
  const changes: SourceImportChange[] = [];

  for (const record of incoming) {
    const current = existingById.get(record.id);
    if (!current) {
      creates.push(record);
      changes.push({
        entityId: record.id,
        action: "CREATE",
        beforeSource: null,
        afterSource: snapshot(record),
      });
      continue;
    }

    if (current.sourceHash === record.sourceHash && current.sourceVersion === record.sourceVersion) {
      unchanged.push(record.id);
      continue;
    }

    updates.push(record);
    changes.push({
      entityId: record.id,
      action: "UPDATE",
      beforeSource: snapshot(current),
      afterSource: snapshot(record),
    });
  }

  for (const current of existing) {
    if (incomingIds.has(current.id)) continue;
    archives.push(current.id);
    changes.push({
      entityId: current.id,
      action: "ARCHIVE",
      beforeSource: snapshot(current),
      afterSource: null,
    });
  }

  return { creates, updates, unchanged, archives, changes };
}

export function candidateIsPubliclyEligible(candidate: EquipmentCandidateVisibility): boolean {
  return candidate.verificationStatus === "VERIFIED"
    && Boolean(candidate.catalogProductId || candidate.catalogModelId);
}

function incomingRecords(plan: ApplicationsImportPlan): Record<ApplicationsEntityType, IncomingSourceRecord[]> {
  const sourceVersion = plan.sourceVersion;
  return {
    industry: plan.industries.map((record) => ({
      id: record.id,
      sourceData: record.sourceData,
      sourceHash: record.sourceHash,
      sourceVersion,
    })),
    product: plan.canonicalProducts.map((record) => ({
      id: record.id,
      sourceData: record.sourceData,
      sourceHash: record.sourceHash,
      sourceVersion,
    })),
    membership: plan.memberships.map((record) => ({
      id: record.id,
      sourceData: record.sourceData,
      sourceHash: record.sourceHash,
      sourceVersion,
    })),
    process: plan.processes.map((record) => ({
      id: record.id,
      sourceData: record.sourceData,
      sourceHash: record.sourceHash,
      sourceVersion,
    })),
    step: plan.processSteps.map((record) => ({
      id: record.id,
      sourceData: record.sourceData,
      sourceHash: record.sourceHash,
      sourceVersion,
    })),
    candidate: plan.equipmentCandidates.map((record) => ({
      id: record.id,
      sourceData: record.sourceData,
      sourceHash: record.sourceHash,
      sourceVersion,
    })),
  };
}

function summarize(changes: Record<ApplicationsEntityType, SourceRecordChangePlan>): ApplicationsImportResult["changes"] {
  return Object.fromEntries(
    Object.entries(changes).map(([entityType, plan]) => [entityType, {
      create: plan.creates.length,
      update: plan.updates.length,
      unchanged: plan.unchanged.length,
      archive: plan.archives.length,
    }]),
  ) as ApplicationsImportResult["changes"];
}

function hasSourceChanges(changes: Record<ApplicationsEntityType, SourceRecordChangePlan>): boolean {
  return Object.values(changes).some((plan) => plan.changes.length > 0);
}

export async function importApplicationsDataset(input: {
  database?: ApplicationsImportDatabase;
  dataset: ApplicationsDataset;
  write?: boolean;
}): Promise<ApplicationsImportResult> {
  const plan = buildApplicationsImportPlan(input.dataset);
  const incoming = incomingRecords(plan);
  const entityTypes = Object.keys(incoming) as ApplicationsEntityType[];
  const changes = {} as Record<ApplicationsEntityType, SourceRecordChangePlan>;

  for (const entityType of entityTypes) {
    const existing = input.database
      ? await input.database.readSourceRecords(entityType)
      : [];
    changes[entityType] = planSourceRecordChanges(existing, incoming[entityType]);
  }

  if (!input.write) {
    return {
      write: false,
      batchId: null,
      report: plan.report,
      changes: summarize(changes),
    };
  }

  if (!input.database) throw new Error("A database adapter is required when write mode is enabled");
  if (!hasSourceChanges(changes)) {
    return {
      write: true,
      batchId: null,
      report: plan.report,
      changes: summarize(changes),
    };
  }
  const applied = await input.database.applyImport({
    datasetName: input.dataset.metadata.dataset,
    plan,
    changes,
  });

  return {
    write: true,
    batchId: applied.batchId,
    report: plan.report,
    changes: summarize(changes),
  };
}
