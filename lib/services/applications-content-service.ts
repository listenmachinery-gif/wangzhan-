import "server-only";

import { revalidatePath } from "next/cache";
import { Prisma, type PrismaClient } from "@prisma/client";
import { z, ZodError } from "zod";

import {
  applicationEntityTypeSchema,
  parseApplicationContentDocument,
  type ApplicationContentDocument,
} from "@/lib/applications/content-schema";
import { can, type Permission, type Principal } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";

type Revalidate = (path: string) => void | Promise<void>;
type Transaction = Prisma.TransactionClient;

export class ApplicationsPermissionError extends Error {}
export class ApplicationsNotFoundError extends Error {}
export class ApplicationsConflictError extends Error {}
export class ApplicationsValidationError extends Error {
  constructor(message: string, readonly details: string[] = []) {
    super(message);
  }
}

const internalPathSchema = z.string().trim().min(1).max(500).refine(
  (value) => value.startsWith("/") && !value.startsWith("//") && !value.includes("\\"),
  "Expected a safe internal path.",
);
const createSchema = z.object({
  key: z.string().trim().min(3).max(240),
  entityType: applicationEntityTypeSchema,
  entityId: z.string().trim().min(1).max(240),
  locale: z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/),
  pathname: internalPathSchema,
  content: z.unknown(),
}).strict();
const saveSchema = z.object({
  version: z.number().int().positive(),
  pathname: internalPathSchema.optional(),
  content: z.unknown(),
}).strict();
const versionSchema = z.object({ version: z.number().int().positive() }).strict();
const rollbackSchema = versionSchema.extend({ targetVersion: z.number().int().positive() }).strict();
const listSchema = z.object({
  query: z.string().trim().max(160).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  entityType: applicationEntityTypeSchema.optional(),
  locale: z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
}).strict();
const taxonomySchema = z.object({
  query: z.string().trim().max(160).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
}).strict();
const equipmentListSchema = taxonomySchema.extend({
  processCode: z.string().trim().max(20).optional(),
  verificationStatus: z.enum(["DRAFT", "VERIFIED", "DISABLED"]).optional(),
}).strict();
const equipmentUpdateSchema = z.object({
  updatedAt: z.string().datetime(),
  verificationStatus: z.enum(["DRAFT", "VERIFIED", "DISABLED"]),
  catalogProductId: z.string().trim().min(1).nullable(),
  catalogModelId: z.string().trim().min(1).nullable(),
  notes: z.string().trim().max(2_000),
}).strict();

function assertPermission(principal: Principal, permission: Permission) {
  if (!can(principal, permission)) throw new ApplicationsPermissionError(`Missing required permission: ${permission}`);
}

function json(document: ApplicationContentDocument) {
  return document as unknown as Prisma.InputJsonValue;
}

function parseDocument(raw: unknown) {
  try {
    return parseApplicationContentDocument(raw);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ApplicationsValidationError(
        "Applications content is not valid.",
        error.issues.map((issue) => `${issue.path.join(".") || "content"}: ${issue.message}`),
      );
    }
    throw error;
  }
}

function mediaIds(document: ApplicationContentDocument) {
  return [...new Set([document.hero.mediaAssetId, document.seo.openGraphMediaId].filter((id): id is string => Boolean(id)))];
}

async function validateDocumentReferences(
  transaction: Transaction,
  document: ApplicationContentDocument,
  pathname: string,
  publication: boolean,
) {
  const blockers: string[] = [];
  if (document.seo.canonical !== pathname) blockers.push("SEO canonical must match the document pathname.");

  const ids = mediaIds(document);
  const assets = ids.length === 0 ? [] : await transaction.mediaAsset.findMany({
    where: { id: { in: ids } },
    select: { id: true, lifecycleStatus: true, mimeType: true },
  });
  if (assets.length !== ids.length) blockers.push("One or more selected media assets no longer exist.");
  if (publication) {
    for (const asset of assets) {
      if (asset.lifecycleStatus !== "ACTIVE") blockers.push(`Media asset ${asset.id} is not active.`);
      if (!asset.mimeType.startsWith("image/")) blockers.push(`Media asset ${asset.id} must be an image.`);
    }
    if (!document.seo.robotsIndex) blockers.push("Enable search indexing before publication.");
  }
  if (blockers.length > 0) throw new ApplicationsValidationError("Applications content failed validation.", blockers);
  return ids;
}

async function syncMediaReferences(
  transaction: Transaction,
  entityType: "ApplicationContentDraft" | "ApplicationContentPublished",
  entityId: string,
  document: ApplicationContentDocument,
) {
  await transaction.mediaReference.deleteMany({ where: { entityType, entityId } });
  const rows = [
    document.hero.mediaAssetId ? { mediaAssetId: document.hero.mediaAssetId, entityType, entityId, field: "hero" } : null,
    document.seo.openGraphMediaId ? { mediaAssetId: document.seo.openGraphMediaId, entityType, entityId, field: "seo.openGraph" } : null,
  ].filter((row): row is NonNullable<typeof row> => row !== null);
  if (rows.length > 0) await transaction.mediaReference.createMany({ data: rows });
}

function isUniqueConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function isTransactionConflict(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2034";
}

function throwTransactionError(error: unknown): never {
  if (isTransactionConflict(error)) throw new ApplicationsConflictError("Applications content changed concurrently. Refresh and try again.");
  if (isUniqueConflict(error)) throw new ApplicationsValidationError("The content key, entity/locale combination, or pathname already exists.");
  throw error;
}

function publicationPaths(pathname: string) {
  return [...new Set([pathname, "/applications", "/applications/industries", "/applications/processes", "/sitemap.xml"])];
}

export class ApplicationsContentService {
  constructor(private readonly database: PrismaClient = db, private readonly revalidate: Revalidate = revalidatePath) {}

  async list(principal: Principal, rawQuery: unknown = {}) {
    assertPermission(principal, "page.read");
    const query = listSchema.parse(rawQuery);
    const where: Prisma.ApplicationContentDocumentWhereInput = {
      status: query.status,
      entityType: query.entityType,
      locale: query.locale,
      OR: query.query ? [
        { key: { contains: query.query, mode: "insensitive" } },
        { pathname: { contains: query.query, mode: "insensitive" } },
        { draftContent: { path: ["title"], string_contains: query.query } },
      ] : undefined,
    };
    const [items, total] = await Promise.all([
      this.database.applicationContentDocument.findMany({
        where,
        select: {
          id: true,
          key: true,
          entityType: true,
          entityId: true,
          locale: true,
          pathname: true,
          draftContent: true,
          status: true,
          version: true,
          publishedVersion: true,
          publishedAt: true,
          coverMediaId: true,
          updatedAt: true,
        },
        orderBy: { updatedAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.database.applicationContentDocument.count({ where }),
    ]);
    return { items, total, page: query.page, limit: query.limit, pages: Math.max(1, Math.ceil(total / query.limit)) };
  }

  async get(principal: Principal, id: string) {
    assertPermission(principal, "page.read");
    const record = await this.database.applicationContentDocument.findUnique({
      where: { id },
      include: { versions: { orderBy: { version: "desc" }, take: 100 } },
    });
    if (!record) throw new ApplicationsNotFoundError("Applications content document was not found.");
    return record;
  }

  async create(principal: Principal, rawInput: unknown) {
    assertPermission(principal, "page.write");
    const input = createSchema.parse(rawInput);
    const document = parseDocument(input.content);
    try {
      return await this.database.$transaction(async (transaction) => {
        await validateDocumentReferences(transaction, document, input.pathname, false);
        const created = await transaction.applicationContentDocument.create({
          data: {
            key: input.key,
            entityType: input.entityType,
            entityId: input.entityId,
            locale: input.locale,
            pathname: input.pathname,
            draftContent: json(document),
            coverMediaId: document.hero.mediaAssetId,
          },
        });
        await syncMediaReferences(transaction, "ApplicationContentDraft", created.id, document);
        await transaction.applicationContentVersion.create({
          data: { documentId: created.id, version: 1, snapshot: json(document), action: "CREATE", createdById: principal.id },
        });
        await transaction.auditLog.create({
          data: {
            actorId: principal.id,
            action: "applications.create",
            entityType: "ApplicationContentDocument",
            entityId: created.id,
            after: { key: created.key, pathname: created.pathname, version: created.version },
          },
        });
        return transaction.applicationContentDocument.findUniqueOrThrow({ where: { id: created.id } });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ApplicationsValidationError) throw error;
      throwTransactionError(error);
    }
  }

  async saveDraft(principal: Principal, id: string, rawInput: unknown) {
    assertPermission(principal, "page.write");
    const input = saveSchema.parse(rawInput);
    const document = parseDocument(input.content);
    try {
      return await this.database.$transaction(async (transaction) => {
        const current = await transaction.applicationContentDocument.findUnique({ where: { id } });
        if (!current) throw new ApplicationsNotFoundError("Applications content document was not found.");
        const pathname = input.pathname ?? current.pathname;
        await validateDocumentReferences(transaction, document, pathname, false);
        const nextVersion = current.version + 1;
        const changed = await transaction.applicationContentDocument.updateMany({
          where: { id, version: input.version },
          data: {
            pathname,
            draftContent: json(document),
            status: "DRAFT",
            coverMediaId: document.hero.mediaAssetId,
            version: { increment: 1 },
          },
        });
        if (changed.count !== 1) throw new ApplicationsConflictError("Applications content has changed. Refresh before saving.");
        await syncMediaReferences(transaction, "ApplicationContentDraft", id, document);
        await transaction.applicationContentVersion.create({
          data: { documentId: id, version: nextVersion, snapshot: json(document), action: "SAVE", createdById: principal.id },
        });
        await transaction.auditLog.create({
          data: {
            actorId: principal.id,
            action: "applications.save",
            entityType: "ApplicationContentDocument",
            entityId: id,
            before: { version: current.version, pathname: current.pathname },
            after: { version: nextVersion, pathname },
          },
        });
        return transaction.applicationContentDocument.findUniqueOrThrow({ where: { id } });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ApplicationsConflictError || error instanceof ApplicationsNotFoundError || error instanceof ApplicationsValidationError) throw error;
      throwTransactionError(error);
    }
  }

  async publish(principal: Principal, id: string, rawInput: unknown) {
    assertPermission(principal, "page.publish");
    const input = versionSchema.parse(rawInput);
    let published;
    try {
      published = await this.database.$transaction(async (transaction) => {
        const current = await transaction.applicationContentDocument.findUnique({ where: { id } });
        if (!current) throw new ApplicationsNotFoundError("Applications content document was not found.");
        const document = parseDocument(current.draftContent);
        await validateDocumentReferences(transaction, document, current.pathname, true);
        const nextVersion = current.version + 1;
        const publishedAt = new Date();
        const changed = await transaction.applicationContentDocument.updateMany({
          where: { id, version: input.version },
          data: {
            status: "PUBLISHED",
            publishedContent: json(document),
            publishedVersion: nextVersion,
            publishedAt,
            archivedAt: null,
            coverMediaId: document.hero.mediaAssetId,
            version: { increment: 1 },
          },
        });
        if (changed.count !== 1) throw new ApplicationsConflictError("Applications content has changed. Refresh before publishing.");
        await syncMediaReferences(transaction, "ApplicationContentPublished", id, document);
        await transaction.applicationContentVersion.create({
          data: { documentId: id, version: nextVersion, snapshot: json(document), action: "PUBLISH", createdById: principal.id, publishedAt },
        });
        await transaction.auditLog.create({
          data: {
            actorId: principal.id,
            action: "applications.publish",
            entityType: "ApplicationContentDocument",
            entityId: id,
            before: { status: current.status, version: current.version },
            after: { status: "PUBLISHED", version: nextVersion },
          },
        });
        return transaction.applicationContentDocument.findUniqueOrThrow({ where: { id } });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ApplicationsConflictError || error instanceof ApplicationsNotFoundError || error instanceof ApplicationsValidationError) throw error;
      throwTransactionError(error);
    }
    await this.revalidatePublication(published.pathname);
    return published;
  }

  async unpublish(principal: Principal, id: string, rawInput: unknown) {
    assertPermission(principal, "page.publish");
    const input = versionSchema.parse(rawInput);
    let unpublished;
    try {
      unpublished = await this.database.$transaction(async (transaction) => {
        const current = await transaction.applicationContentDocument.findUnique({ where: { id } });
        if (!current) throw new ApplicationsNotFoundError("Applications content document was not found.");
        const document = parseDocument(current.draftContent);
        const nextVersion = current.version + 1;
        const changed = await transaction.applicationContentDocument.updateMany({
          where: { id, version: input.version },
          data: { status: "DRAFT", publishedAt: null, version: { increment: 1 } },
        });
        if (changed.count !== 1) throw new ApplicationsConflictError("Applications content has changed. Refresh before unpublishing.");
        await transaction.mediaReference.deleteMany({ where: { entityType: "ApplicationContentPublished", entityId: id } });
        await transaction.applicationContentVersion.create({
          data: { documentId: id, version: nextVersion, snapshot: json(document), action: "UNPUBLISH", createdById: principal.id },
        });
        await transaction.auditLog.create({
          data: {
            actorId: principal.id,
            action: "applications.unpublish",
            entityType: "ApplicationContentDocument",
            entityId: id,
            before: { status: current.status, version: current.version },
            after: { status: "DRAFT", version: nextVersion },
          },
        });
        return transaction.applicationContentDocument.findUniqueOrThrow({ where: { id } });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ApplicationsConflictError || error instanceof ApplicationsNotFoundError || error instanceof ApplicationsValidationError) throw error;
      throwTransactionError(error);
    }
    await this.revalidatePublication(unpublished.pathname);
    return unpublished;
  }

  async rollback(principal: Principal, id: string, rawInput: unknown) {
    assertPermission(principal, "page.write");
    const input = rollbackSchema.parse(rawInput);
    try {
      return await this.database.$transaction(async (transaction) => {
        const [current, target] = await Promise.all([
          transaction.applicationContentDocument.findUnique({ where: { id } }),
          transaction.applicationContentVersion.findUnique({
            where: { documentId_version: { documentId: id, version: input.targetVersion } },
          }),
        ]);
        if (!current || !target) throw new ApplicationsNotFoundError("Applications content document or selected version was not found.");
        const document = parseDocument(target.snapshot);
        await validateDocumentReferences(transaction, document, current.pathname, false);
        const nextVersion = current.version + 1;
        const changed = await transaction.applicationContentDocument.updateMany({
          where: { id, version: input.version },
          data: {
            draftContent: json(document),
            status: "DRAFT",
            coverMediaId: document.hero.mediaAssetId,
            version: { increment: 1 },
          },
        });
        if (changed.count !== 1) throw new ApplicationsConflictError("Applications content has changed. Refresh before rolling back.");
        await syncMediaReferences(transaction, "ApplicationContentDraft", id, document);
        await transaction.applicationContentVersion.create({
          data: { documentId: id, version: nextVersion, snapshot: json(document), action: "ROLLBACK", createdById: principal.id },
        });
        await transaction.auditLog.create({
          data: {
            actorId: principal.id,
            action: "applications.rollback",
            entityType: "ApplicationContentDocument",
            entityId: id,
            before: { version: current.version },
            after: { version: nextVersion, targetVersion: input.targetVersion },
          },
        });
        return transaction.applicationContentDocument.findUniqueOrThrow({ where: { id } });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ApplicationsConflictError || error instanceof ApplicationsNotFoundError || error instanceof ApplicationsValidationError) throw error;
      throwTransactionError(error);
    }
  }

  async taxonomy(principal: Principal, rawQuery: unknown = {}) {
    assertPermission(principal, "page.read");
    const query = taxonomySchema.parse(rawQuery);
    const skip = (query.page - 1) * query.limit;
    const industryWhere: Prisma.ApplicationIndustryWhereInput = query.query ? {
      OR: [
        { nameEn: { contains: query.query, mode: "insensitive" } },
        { nameZh: { contains: query.query, mode: "insensitive" } },
        { slug: { contains: query.query, mode: "insensitive" } },
      ],
    } : {};
    const [industries, industryTotal, productCount, processCount, solutionCount] = await Promise.all([
      this.database.applicationIndustry.findMany({ where: industryWhere, orderBy: { displayOrder: "asc" }, skip, take: query.limit }),
      this.database.applicationIndustry.count({ where: industryWhere }),
      this.database.applicationProduct.count(),
      this.database.applicationProcess.count(),
      this.database.applicationSolution.count(),
    ]);
    return {
      industries,
      counts: { industries: industryTotal, products: productCount, processes: processCount, solutions: solutionCount },
      page: query.page,
      limit: query.limit,
      pages: Math.max(1, Math.ceil(industryTotal / query.limit)),
    };
  }

  async equipment(principal: Principal, rawQuery: unknown = {}) {
    assertPermission(principal, "page.read");
    const query = equipmentListSchema.parse(rawQuery);
    const where: Prisma.ApplicationEquipmentCandidateWhereInput = {
      processCode: query.processCode,
      verificationStatus: query.verificationStatus,
      equipmentNameEn: query.query ? { contains: query.query, mode: "insensitive" } : undefined,
    };
    const [items, total] = await Promise.all([
      this.database.applicationEquipmentCandidate.findMany({
        where,
        include: {
          catalogProduct: { select: { id: true, name: true, slug: true, status: true } },
          catalogModel: { select: { id: true, name: true, active: true, productId: true } },
          step: { select: { process: { select: { code: true, nameEn: true } } } },
          membership: { select: { id: true, sourceNameEn: true, industry: { select: { nameEn: true, slug: true } } } },
        },
        orderBy: { updatedAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.database.applicationEquipmentCandidate.count({ where }),
    ]);
    return { items, total, page: query.page, limit: query.limit, pages: Math.max(1, Math.ceil(total / query.limit)) };
  }

  async updateEquipment(principal: Principal, id: string, rawInput: unknown) {
    assertPermission(principal, "page.write");
    const input = equipmentUpdateSchema.parse(rawInput);
    try {
      return await this.database.$transaction(async (transaction) => {
        const current = await transaction.applicationEquipmentCandidate.findUnique({ where: { id } });
        if (!current) throw new ApplicationsNotFoundError("Equipment candidate was not found.");
        if (input.verificationStatus === "VERIFIED" && !input.catalogProductId && !input.catalogModelId) {
          throw new ApplicationsValidationError("Verified equipment must link to a real catalogue product or model.");
        }

        const [product, model] = await Promise.all([
          input.catalogProductId ? transaction.product.findUnique({ where: { id: input.catalogProductId } }) : null,
          input.catalogModelId ? transaction.productModel.findUnique({ where: { id: input.catalogModelId } }) : null,
        ]);
        if (input.catalogProductId && !product) throw new ApplicationsValidationError("The selected catalogue product does not exist.");
        if (input.catalogModelId && !model) throw new ApplicationsValidationError("The selected catalogue model does not exist.");
        if (model && !model.active) throw new ApplicationsValidationError("The selected catalogue model is inactive.");
        if (model && input.catalogProductId && model.productId !== input.catalogProductId) {
          throw new ApplicationsValidationError("The selected catalogue model does not belong to the selected product.");
        }
        if (input.verificationStatus === "VERIFIED" && product && (product.status !== "PUBLISHED" || !product.publishedAt)) {
          throw new ApplicationsValidationError("Verified equipment must link to a published catalogue product.");
        }

        const expectedUpdatedAt = new Date(input.updatedAt);
        const changed = await transaction.applicationEquipmentCandidate.updateMany({
          where: { id, updatedAt: expectedUpdatedAt },
          data: {
            verificationStatus: input.verificationStatus,
            catalogProductId: input.catalogProductId,
            catalogModelId: input.catalogModelId,
            notes: input.notes || null,
          },
        });
        if (changed.count !== 1) throw new ApplicationsConflictError("Equipment candidate changed. Refresh before saving.");
        const updated = await transaction.applicationEquipmentCandidate.findUnique({ where: { id } });
        await transaction.auditLog.create({
          data: {
            actorId: principal.id,
            action: input.verificationStatus === "VERIFIED" ? "applications.equipment.verify" : "applications.equipment.update",
            entityType: "ApplicationEquipmentCandidate",
            entityId: id,
            before: {
              verificationStatus: current.verificationStatus,
              catalogProductId: current.catalogProductId,
              catalogModelId: current.catalogModelId,
            },
            after: {
              verificationStatus: input.verificationStatus,
              catalogProductId: input.catalogProductId,
              catalogModelId: input.catalogModelId,
            },
          },
        });
        return updated;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ApplicationsConflictError || error instanceof ApplicationsNotFoundError || error instanceof ApplicationsValidationError) throw error;
      throwTransactionError(error);
    }
  }

  private async revalidatePublication(pathname: string) {
    for (const path of publicationPaths(pathname)) {
      try {
        await this.revalidate(path);
      } catch (error) {
        console.error("Applications content committed but cache invalidation failed", path, error instanceof Error ? error.message : "UnknownError");
      }
    }
  }
}
