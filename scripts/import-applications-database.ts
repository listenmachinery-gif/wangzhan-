import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@prisma/client";
import { config } from "dotenv";

import { parseApplicationsDataset } from "../lib/applications/dataset-schema";
import {
  importApplicationsDataset,
  type ApplicationsEntityType,
  type ApplicationsImportDatabase,
  type ExistingSourceRecord,
  type SourceRecordChangePlan,
} from "../lib/applications/importer";
import type { ApplicationsImportPlan } from "../lib/applications/import-plan";

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

function option(name: string): string | undefined {
  const prefix = `${name}=`;
  return process.argv.find((value) => value.startsWith(prefix))?.slice(prefix.length);
}

function productionLike(databaseUrl: string): boolean {
  const url = new URL(databaseUrl);
  const local = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  return !local || /prod(?:uction)?/i.test(url.pathname);
}

function json(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function chunks<T>(items: T[], size = 250): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size));
  return result;
}

class PrismaApplicationsImportDatabase implements ApplicationsImportDatabase {
  constructor(private readonly database: PrismaClient) {}

  async readSourceRecords(entityType: ApplicationsEntityType): Promise<ExistingSourceRecord[]> {
    const select = { id: true, sourceData: true, sourceHash: true, sourceVersion: true } as const;
    switch (entityType) {
      case "industry": return this.database.applicationIndustry.findMany({ select });
      case "product": return this.database.applicationProduct.findMany({ select });
      case "membership": return this.database.applicationIndustryProduct.findMany({ select });
      case "process": {
        const rows = await this.database.applicationProcess.findMany({
          select: { code: true, sourceData: true, sourceHash: true, sourceVersion: true },
        });
        return rows.map(({ code, ...row }) => ({ id: code, ...row }));
      }
      case "step": return this.database.applicationProcessStep.findMany({ select });
      case "candidate": return this.database.applicationEquipmentCandidate.findMany({ select });
    }
  }

  async applyImport(input: {
    datasetName: string;
    plan: ApplicationsImportPlan;
    changes: Record<ApplicationsEntityType, SourceRecordChangePlan>;
  }): Promise<{ batchId: string }> {
    return this.database.$transaction(async (tx) => {
      const batch = await tx.applicationImportBatch.create({
        data: {
          dataset: input.datasetName,
          sourceVersion: input.plan.sourceVersion,
          sourceChecksum: input.plan.sourceHash,
          status: "PLANNED",
          writeMode: true,
          report: json(input.plan.report),
        },
      });
      const importedAt = new Date();

      await this.applyIndustries(tx, input.plan, input.changes.industry, importedAt);
      await this.applyProducts(tx, input.plan, input.changes.product, importedAt);
      await this.applyMemberships(tx, input.plan, input.changes.membership, importedAt);
      await this.applyProcesses(tx, input.plan, input.changes.process, importedAt);
      await this.applySteps(tx, input.plan, input.changes.step, importedAt);
      await this.applyCandidates(tx, input.plan, input.changes.candidate, importedAt);

      const auditRows = Object.entries(input.changes).flatMap(([entityType, plan]) =>
        plan.changes.map((change) => ({
          batchId: batch.id,
          entityType,
          entityId: change.entityId,
          action: change.action,
          beforeSource: change.beforeSource === null ? Prisma.DbNull : json(change.beforeSource),
          afterSource: change.afterSource === null ? Prisma.DbNull : json(change.afterSource),
        })),
      );
      for (const rows of chunks(auditRows)) await tx.applicationImportChange.createMany({ data: rows });
      await tx.applicationImportBatch.update({
        where: { id: batch.id },
        data: { status: "APPLIED", appliedAt: importedAt },
      });
      return { batchId: batch.id };
    }, { maxWait: 30_000, timeout: 900_000 });
  }

  private async applyIndustries(
    tx: Prisma.TransactionClient,
    plan: ApplicationsImportPlan,
    changes: SourceRecordChangePlan,
    importedAt: Date,
  ): Promise<void> {
    const byId = new Map(plan.industries.map((row) => [row.id, row]));
    const creates = changes.creates.map((change) => {
      const row = byId.get(change.id)!;
      return {
        id: row.id, order: row.order, displayOrder: row.order,
        nameEn: row.nameEn, nameZh: row.nameZh, slug: row.slug, url: row.sourceData.url,
        sourceData: json(row.sourceData), sourceHash: row.sourceHash,
        sourceVersion: plan.sourceVersion, importedAt,
      };
    });
    for (const rows of chunks(creates)) await tx.applicationIndustry.createMany({ data: rows });
    await this.updateCommon(tx, "industry", changes, importedAt);
  }

  private async applyProducts(
    tx: Prisma.TransactionClient,
    plan: ApplicationsImportPlan,
    changes: SourceRecordChangePlan,
    importedAt: Date,
  ): Promise<void> {
    const byId = new Map(plan.canonicalProducts.map((row) => [row.id, row]));
    const creates = changes.creates.map((change) => {
      const row = byId.get(change.id)!;
      return {
        id: row.id, nameEn: row.nameEn, nameZh: row.nameZh, slug: row.slug,
        sourceData: json(row.sourceData), sourceHash: row.sourceHash,
        sourceVersion: plan.sourceVersion, importedAt,
      };
    });
    for (const rows of chunks(creates)) await tx.applicationProduct.createMany({ data: rows });
    await this.updateCommon(tx, "product", changes, importedAt);
  }

  private async applyMemberships(
    tx: Prisma.TransactionClient,
    plan: ApplicationsImportPlan,
    changes: SourceRecordChangePlan,
    importedAt: Date,
  ): Promise<void> {
    const byId = new Map(plan.memberships.map((row) => [row.id, row]));
    const creates = changes.creates.map((change) => {
      const row = byId.get(change.id)!;
      const source = row.sourceData;
      return {
        id: row.id, sourceProductId: row.sourceProductId, industryId: row.industryId, productId: row.productId,
        sourceNameEn: source.name_en, sourceNameZh: source.name_zh,
        sourceSlug: source.slug, sourceUrl: source.url, processRouteOriginal: source.process_route_original,
        material: source.material || null, typicalThicknessMm: source.typical_thickness_mm || null,
        typicalDimensionsMm: source.typical_dimensions_mm || null,
        precisionRequirement: source.precision_requirement || null,
        primarySeoKeyword: source.primary_seo_keyword || null,
        seoTitle: source.seo_title || null, metaDescription: source.meta_description || null,
        imageUrl: source.image_url || null, imageAlt: source.image_alt || null,
        sourceNote: source.source_note || null, engineeringNote: source.engineering_note || null,
        sourceData: json(source), sourceHash: row.sourceHash,
        sourceVersion: plan.sourceVersion, importedAt,
      };
    });
    for (const rows of chunks(creates)) await tx.applicationIndustryProduct.createMany({ data: rows });
    await this.updateCommon(tx, "membership", changes, importedAt);
  }

  private async applyProcesses(
    tx: Prisma.TransactionClient,
    plan: ApplicationsImportPlan,
    changes: SourceRecordChangePlan,
    importedAt: Date,
  ): Promise<void> {
    const byId = new Map(plan.processes.map((row) => [row.id, row]));
    const creates = changes.creates.map((change) => {
      const row = byId.get(change.id)!;
      const source = row.sourceData;
      return {
        code: row.code, nameEn: row.nameEn, nameZh: row.nameZh,
        slug: row.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        equipmentZh: source.equipment_zh || null, equipmentEnOptions: json(source.equipment_en_options),
        notes: source.notes || null, displayOrder: row.order,
        sourceData: json(source), sourceHash: row.sourceHash,
        sourceVersion: plan.sourceVersion, importedAt,
      };
    });
    for (const rows of chunks(creates)) await tx.applicationProcess.createMany({ data: rows });
    await this.updateCommon(tx, "process", changes, importedAt);
  }

  private async applySteps(
    tx: Prisma.TransactionClient,
    plan: ApplicationsImportPlan,
    changes: SourceRecordChangePlan,
    importedAt: Date,
  ): Promise<void> {
    const byId = new Map(plan.processSteps.map((row) => [row.id, row]));
    const creates = changes.creates.map((change) => {
      const row = byId.get(change.id)!;
      const source = row.sourceData;
      return {
        id: row.id, membershipId: row.membershipId, processCode: row.processId,
        stageOrder: source.stage_order, alternativeGroup: source.alternative_group,
        alternativeOption: source.alternative_option, choiceType: source.choice_type,
        sourceProcessNameEn: source.process_name_en, sourceProcessNameZh: source.process_name_zh,
        stageDescription: source.stage_description || null,
        engineeringReviewRequired: source.engineering_review_required,
        sourceData: json(source), sourceHash: row.sourceHash,
        sourceVersion: plan.sourceVersion, importedAt,
      };
    });
    for (const rows of chunks(creates)) await tx.applicationProcessStep.createMany({ data: rows });
    await this.updateCommon(tx, "step", changes, importedAt);
  }

  private async applyCandidates(
    tx: Prisma.TransactionClient,
    plan: ApplicationsImportPlan,
    changes: SourceRecordChangePlan,
    importedAt: Date,
  ): Promise<void> {
    const byId = new Map(plan.equipmentCandidates.map((row) => [row.id, row]));
    const creates = changes.creates.map((change) => {
      const row = byId.get(change.id)!;
      const source = row.sourceData;
      return {
        id: row.id, stepId: row.stepId, membershipId: row.membershipId, processCode: source.process_code,
        equipmentNameEn: source.equipment_name_en, relationship: source.relationship,
        selectionConditions: source.selection_conditions || null,
        sourceIsZyronProduct: source.is_zyron_product || null,
        verificationStatus: "DRAFT" as const, catalogProductId: null, catalogModelId: null,
        sourceData: json(source), sourceHash: row.sourceHash,
        sourceVersion: plan.sourceVersion, importedAt,
      };
    });
    for (const rows of chunks(creates)) await tx.applicationEquipmentCandidate.createMany({ data: rows });
    await this.updateCommon(tx, "candidate", changes, importedAt);
  }

  private async updateCommon(
    tx: Prisma.TransactionClient,
    entityType: ApplicationsEntityType,
    changes: SourceRecordChangePlan,
    importedAt: Date,
  ): Promise<void> {
    for (const change of changes.updates) {
      const data = {
        sourceData: json(change.sourceData), sourceHash: change.sourceHash,
        sourceVersion: change.sourceVersion, importedAt, archivedAt: null,
      };
      switch (entityType) {
        case "industry": await tx.applicationIndustry.update({ where: { id: change.id }, data }); break;
        case "product": await tx.applicationProduct.update({ where: { id: change.id }, data }); break;
        case "membership": await tx.applicationIndustryProduct.update({ where: { id: change.id }, data }); break;
        case "process": await tx.applicationProcess.update({ where: { code: change.id }, data }); break;
        case "step": await tx.applicationProcessStep.update({ where: { id: change.id }, data }); break;
        case "candidate": await tx.applicationEquipmentCandidate.update({ where: { id: change.id }, data }); break;
      }
    }
    for (const id of changes.archives) {
      const data = { archivedAt: importedAt };
      switch (entityType) {
        case "industry": await tx.applicationIndustry.update({ where: { id }, data }); break;
        case "product": await tx.applicationProduct.update({ where: { id }, data }); break;
        case "membership": await tx.applicationIndustryProduct.update({ where: { id }, data }); break;
        case "process": await tx.applicationProcess.update({ where: { code: id }, data }); break;
        case "step": await tx.applicationProcessStep.update({ where: { id }, data }); break;
        case "candidate": await tx.applicationEquipmentCandidate.update({ where: { id }, data }); break;
      }
    }
  }
}

async function main(): Promise<void> {
  const write = hasFlag("--write");
  if (write && hasFlag("--dry-run")) throw new Error("Choose either --write or --dry-run, not both.");
  const file = resolve(process.cwd(), option("--file") ?? "prisma/data/applications/zyron-applications-v1.json");
  const dataset = parseApplicationsDataset(JSON.parse(await readFile(file, "utf8")));

  if (!write) {
    const result = await importApplicationsDataset({ dataset, write: false });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  config({ path: option("--env") ?? ".env.local", override: false, quiet: true });
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required for write mode.");
  const authorized = option("--confirm-write") === "IMPORT_APPLICATIONS"
    && process.env.APPLICATIONS_IMPORT_ALLOW_WRITE === "true";
  if (!authorized) {
    throw new Error("Write mode requires --confirm-write=IMPORT_APPLICATIONS and APPLICATIONS_IMPORT_ALLOW_WRITE=true.");
  }
  if (productionLike(databaseUrl)) {
    const productionAuthorized = hasFlag("--authorize-production")
      && process.env.ZYRON_PRODUCTION_CHANGE_AUTHORIZED === "true";
    if (!productionAuthorized) throw new Error("Refusing production-like Applications writes without separate explicit authorization.");
  }

  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
  try {
    const result = await importApplicationsDataset({
      database: new PrismaApplicationsImportDatabase(database),
      dataset,
      write: true,
    });
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await database.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
