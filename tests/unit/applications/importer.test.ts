import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

import {
  candidateIsPubliclyEligible,
  importApplicationsDataset,
  planSourceRecordChanges,
  type ApplicationsEntityType,
  type ExistingSourceRecord,
  type IncomingSourceRecord,
} from "@/lib/applications/importer";
import { parseApplicationsDataset } from "@/lib/applications/dataset-schema";
import { buildApplicationsImportPlan } from "@/lib/applications/import-plan";

const existingRecord = (overrides: Partial<ExistingSourceRecord> = {}): ExistingSourceRecord => ({
  id: "IND-01",
  sourceData: { name_en: "Source name" },
  sourceHash: "old-hash",
  sourceVersion: "0.9",
  editorial: {
    summary: "Hand-edited summary",
    reviewStatus: "VERIFIED",
    catalogProductId: "catalog-product-1",
  },
  ...overrides,
});

const incomingRecord = (overrides: Partial<IncomingSourceRecord> = {}): IncomingSourceRecord => ({
  id: "IND-01",
  sourceData: { name_en: "Updated source name" },
  sourceHash: "new-hash",
  sourceVersion: "1.0",
  ...overrides,
});

describe("Applications source import safety", () => {
  it("updates provenance while preserving human editorial and verification fields", () => {
    const existing = existingRecord();
    const plan = planSourceRecordChanges([existing], [incomingRecord()]);

    expect(plan.updates).toEqual([
      expect.objectContaining({
        id: "IND-01",
        sourceData: { name_en: "Updated source name" },
        sourceHash: "new-hash",
        sourceVersion: "1.0",
      }),
    ]);
    expect(plan.updates[0]).not.toHaveProperty("summary");
    expect(plan.updates[0]).not.toHaveProperty("reviewStatus");
    expect(plan.updates[0]).not.toHaveProperty("catalogProductId");
    expect(existing.editorial).toEqual({
      summary: "Hand-edited summary",
      reviewStatus: "VERIFIED",
      catalogProductId: "catalog-product-1",
    });
  });

  it("is idempotent when the same source snapshot is imported twice", () => {
    const existing = existingRecord({
      sourceData: { name_en: "Updated source name" },
      sourceHash: "new-hash",
      sourceVersion: "1.0",
    });
    const plan = planSourceRecordChanges([existing], [incomingRecord()]);

    expect(plan.creates).toEqual([]);
    expect(plan.updates).toEqual([]);
    expect(plan.unchanged).toEqual(["IND-01"]);
    expect(plan.archives).toEqual([]);
  });

  it("does not create an empty audit batch when a write import has no source changes", async () => {
    const dataset = parseApplicationsDataset(JSON.parse(readFileSync(resolve(process.cwd(), "prisma/data/applications/zyron-applications-v1.json"), "utf8")));
    const plan = buildApplicationsImportPlan(dataset);
    const records: Record<ApplicationsEntityType, ExistingSourceRecord[]> = {
      industry: plan.industries.map((row) => ({ id: row.id, sourceData: row.sourceData, sourceHash: row.sourceHash, sourceVersion: plan.sourceVersion })),
      product: plan.canonicalProducts.map((row) => ({ id: row.id, sourceData: row.sourceData, sourceHash: row.sourceHash, sourceVersion: plan.sourceVersion })),
      membership: plan.memberships.map((row) => ({ id: row.id, sourceData: row.sourceData, sourceHash: row.sourceHash, sourceVersion: plan.sourceVersion })),
      process: plan.processes.map((row) => ({ id: row.id, sourceData: row.sourceData, sourceHash: row.sourceHash, sourceVersion: plan.sourceVersion })),
      step: plan.processSteps.map((row) => ({ id: row.id, sourceData: row.sourceData, sourceHash: row.sourceHash, sourceVersion: plan.sourceVersion })),
      candidate: plan.equipmentCandidates.map((row) => ({ id: row.id, sourceData: row.sourceData, sourceHash: row.sourceHash, sourceVersion: plan.sourceVersion })),
    };
    const applyImport = vi.fn();
    const result = await importApplicationsDataset({
      dataset,
      write: true,
      database: {
        readSourceRecords: async (entityType) => records[entityType],
        applyImport,
      },
    });

    expect(result.batchId).toBeNull();
    expect(applyImport).not.toHaveBeenCalled();
    expect(Object.values(result.changes).every((change) => change.create === 0 && change.update === 0 && change.archive === 0)).toBe(true);
  });

  it("records source-only before and after snapshots for rollback", () => {
    const plan = planSourceRecordChanges([existingRecord()], [incomingRecord()]);

    expect(plan.changes).toEqual([
      {
        entityId: "IND-01",
        action: "UPDATE",
        beforeSource: {
          sourceData: { name_en: "Source name" },
          sourceHash: "old-hash",
          sourceVersion: "0.9",
        },
        afterSource: {
          sourceData: { name_en: "Updated source name" },
          sourceHash: "new-hash",
          sourceVersion: "1.0",
        },
      },
    ]);
    expect(plan.changes[0].beforeSource).not.toHaveProperty("editorial");
  });

  it("archives missing source records instead of deleting them", () => {
    const plan = planSourceRecordChanges([existingRecord()], []);

    expect(plan.archives).toEqual(["IND-01"]);
    expect(plan.changes[0]).toEqual(expect.objectContaining({
      entityId: "IND-01",
      action: "ARCHIVE",
      beforeSource: expect.any(Object),
      afterSource: null,
    }));
  });

  it("never exposes an equipment candidate as sold until verification and a catalog link both exist", () => {
    expect(candidateIsPubliclyEligible({ verificationStatus: "DRAFT", catalogProductId: "p1", catalogModelId: null })).toBe(false);
    expect(candidateIsPubliclyEligible({ verificationStatus: "VERIFIED", catalogProductId: null, catalogModelId: null })).toBe(false);
    expect(candidateIsPubliclyEligible({ verificationStatus: "VERIFIED", catalogProductId: "p1", catalogModelId: null })).toBe(true);
    expect(candidateIsPubliclyEligible({ verificationStatus: "VERIFIED", catalogProductId: null, catalogModelId: "m1" })).toBe(true);
  });
});
