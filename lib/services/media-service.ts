import { createHash, randomUUID } from "node:crypto";
import path from "node:path";

import { Prisma, type MediaAsset, type PrismaClient } from "@prisma/client";

import { can, type Permission, type Principal } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { mediaDerivativeSchemaAvailable } from "@/lib/media/derivative-schema";
import { createOptimizedImageDerivative } from "@/lib/media/image-optimization";
import {
  DuplicateMediaError,
  inspectMediaUpload,
  type MediaUsage,
} from "@/lib/storage/file-signatures";
import type { StorageAdapter } from "@/lib/storage/storage-adapter";

export type MediaUploadInput = {
  filename: string;
  declaredMime: string;
  bytes: Uint8Array;
  altText?: string | null;
  category?: string | null;
  usage: MediaUsage;
};

export class MediaServicePermissionError extends Error {
  constructor(permission: Permission) {
    super(`Missing required permission: ${permission}`);
    this.name = "MediaServicePermissionError";
  }
}

export class MediaInUseError extends Error {
  constructor(public readonly references: Array<{ entityType: string; entityId: string; field: string }>) {
    super("Media asset is referenced and cannot be deleted.");
    this.name = "MediaInUseError";
  }
}

export class MediaNotFoundError extends Error {
  constructor() {
    super("Media asset was not found.");
    this.name = "MediaNotFoundError";
  }
}

export class MediaUsageInvariantError extends Error {
  constructor() {
    super("Editorial images require alt text.");
    this.name = "MediaUsageInvariantError";
  }
}

function assertPermission(principal: Principal, permission: Permission) {
  if (!can(principal, permission)) throw new MediaServicePermissionError(permission);
}

function objectKeyFor(filename: string) {
  const extension = path.extname(filename).toLowerCase();
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "/");
  return `media/${date}/${randomUUID()}${extension}`;
}

function releasedDeletedChecksum(checksum: string, mediaId: string) {
  return `${checksum}:deleted:${mediaId}`;
}

function optimizedObjectKey(objectKey: string) {
  const extension = path.extname(objectKey);
  return `${objectKey.slice(0, -extension.length)}.optimized.webp`;
}

export class MediaService {
  constructor(
    private readonly storage: StorageAdapter,
    private readonly database: PrismaClient = db,
  ) {}

  async createUpload(principal: Principal, input: MediaUploadInput): Promise<MediaAsset> {
    assertPermission(principal, "media.write");
    const inspection = await inspectMediaUpload(input);
    const duplicate = await this.database.mediaAsset.findUnique({
      where: { checksum: inspection.checksum },
      select: { id: true, lifecycleStatus: true },
    });
    if (duplicate?.lifecycleStatus === "ACTIVE") {
      throw new DuplicateMediaError(inspection.checksum);
    }
    const objectKey = objectKeyFor(input.filename);
    const canPersistDerivative = inspection.detectedMime.startsWith("image/")
      ? await mediaDerivativeSchemaAvailable(this.database)
      : false;
    const optimized = canPersistDerivative
      ? await createOptimizedImageDerivative({
          bytes: input.bytes,
          mimeType: inspection.detectedMime,
          role: inspection.detectedMime === "image/png" ? "transparent-product" : "product-detail",
        })
      : null;
    const derivativeKey = optimized ? optimizedObjectKey(objectKey) : null;

    await this.storage.put({
      key: objectKey,
      body: input.bytes,
      contentType: inspection.detectedMime,
      cacheControl: "public, max-age=31536000, immutable",
    });
    if (optimized && derivativeKey) {
      try {
        await this.storage.put({
          key: derivativeKey,
          body: optimized.bytes,
          contentType: optimized.mimeType,
          cacheControl: "public, max-age=31536000, immutable",
        });
      } catch (error) {
        await this.storage.delete(objectKey).catch(() => undefined);
        throw error;
      }
    }

    try {
      return await this.database.$transaction(async (transaction) => {
        if (duplicate && duplicate.lifecycleStatus !== "ACTIVE") {
          await transaction.mediaAsset.updateMany({
            where: {
              id: duplicate.id,
              checksum: inspection.checksum,
              lifecycleStatus: duplicate.lifecycleStatus,
            },
            data: { checksum: releasedDeletedChecksum(inspection.checksum, duplicate.id) },
          });
        }
        const asset = await transaction.mediaAsset.create({
          data: {
            objectKey,
            originalName: input.filename,
            mimeType: inspection.detectedMime,
            byteSize: inspection.byteSize,
            checksum: inspection.checksum,
            usage: input.usage,
            altText: input.altText?.trim() || null,
            category: input.category?.trim() || null,
            width: inspection.width,
            height: inspection.height,
            uploadedById: principal.id,
          },
        });
        if (optimized && derivativeKey) {
          await transaction.mediaDerivative.create({
            data: {
              mediaAssetId: asset.id,
              variant: "WEB_OPTIMIZED",
              objectKey: derivativeKey,
              mimeType: optimized.mimeType,
              byteSize: optimized.optimizedBytes,
              checksum: createHash("sha256").update(optimized.bytes).digest("hex"),
              width: optimized.width,
              height: optimized.height,
            },
          });
        }
        await transaction.auditLog.create({
          data: {
            actorId: principal.id,
            action: "media.upload",
            entityType: "MediaAsset",
            entityId: asset.id,
            after: {
              objectKey: asset.objectKey,
              originalName: asset.originalName,
              mimeType: asset.mimeType,
              byteSize: asset.byteSize,
              optimizedByteSize: optimized?.optimizedBytes ?? null,
            },
          },
        });
        return asset;
      });
    } catch (error) {
      await this.storage.delete(objectKey).catch(() => undefined);
      if (derivativeKey) await this.storage.delete(derivativeKey).catch(() => undefined);
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new DuplicateMediaError(inspection.checksum);
      }
      throw error;
    }
  }

  async replace(principal: Principal, mediaId: string, input: MediaUploadInput) {
    assertPermission(principal, "media.write");
    const original = await this.database.mediaAsset.findFirst({
      where: { id: mediaId, lifecycleStatus: "ACTIVE" },
    });
    if (!original) throw new MediaNotFoundError();

    const replacement = await this.createUpload(principal, input);
    try {
      await this.database.$transaction([
        this.database.mediaAsset.update({
          where: { id: original.id },
          data: { replacedById: replacement.id },
        }),
        this.database.auditLog.create({
          data: {
            actorId: principal.id,
            action: "media.replace",
            entityType: "MediaAsset",
            entityId: original.id,
            before: { replacedById: null },
            after: { replacedById: replacement.id },
          },
        }),
      ]);
      return replacement;
    } catch (error) {
      await this.deleteUnreferenced(principal, replacement.id).catch(() => undefined);
      throw error;
    }
  }

  async listReferences(principal: Principal, mediaId: string) {
    assertPermission(principal, "media.read");
    const asset = await this.database.mediaAsset.findUnique({
      where: { id: mediaId },
      include: {
        references: { select: { id: true, entityType: true, entityId: true, field: true, createdAt: true } },
        desktopBanners: { select: { id: true, createdAt: true } },
        tabletBanners: { select: { id: true, createdAt: true } },
        mobileBanners: { select: { id: true, createdAt: true } },
        ogSeoRecords: { select: { id: true, createdAt: true } },
      },
    });
    if (!asset) throw new MediaNotFoundError();
    return [
      ...asset.references,
      ...asset.desktopBanners.map((item) => ({ id: `banner-desktop-${item.id}`, entityType: "Banner", entityId: item.id, field: "desktopMedia", createdAt: item.createdAt })),
      ...asset.tabletBanners.map((item) => ({ id: `banner-tablet-${item.id}`, entityType: "Banner", entityId: item.id, field: "tabletMedia", createdAt: item.createdAt })),
      ...asset.mobileBanners.map((item) => ({ id: `banner-mobile-${item.id}`, entityType: "Banner", entityId: item.id, field: "mobileMedia", createdAt: item.createdAt })),
      ...asset.ogSeoRecords.map((item) => ({ id: `seo-og-${item.id}`, entityType: "SeoRecord", entityId: item.id, field: "ogMedia", createdAt: item.createdAt })),
    ].sort((left, right) => left.createdAt.getTime() - right.createdAt.getTime());
  }

  async deleteUnreferenced(principal: Principal, mediaId: string) {
    assertPermission(principal, "media.delete");
    const current = await this.database.mediaAsset.findUnique({
      where: { id: mediaId },
      select: { lifecycleStatus: true },
    });
    if (!current || current.lifecycleStatus === "DELETED") throw new MediaNotFoundError();
    if (current.lifecycleStatus === "TOMBSTONED") return this.cleanupTombstoned(mediaId, principal.id);

    await this.database.$transaction(
      async (transaction) => {
        const asset = await transaction.mediaAsset.findFirst({
          where: { id: mediaId, lifecycleStatus: "ACTIVE" },
          include: {
            references: { select: { entityType: true, entityId: true, field: true } },
            desktopBanners: { select: { id: true } },
            tabletBanners: { select: { id: true } },
            mobileBanners: { select: { id: true } },
            ogSeoRecords: { select: { id: true } },
          },
        });
        if (!asset) throw new MediaNotFoundError();
        const directReferences = [
          ...asset.desktopBanners.map(({ id }) => ({ entityType: "Banner", entityId: id, field: "desktopMedia" })),
          ...asset.tabletBanners.map(({ id }) => ({ entityType: "Banner", entityId: id, field: "tabletMedia" })),
          ...asset.mobileBanners.map(({ id }) => ({ entityType: "Banner", entityId: id, field: "mobileMedia" })),
          ...asset.ogSeoRecords.map(({ id }) => ({ entityType: "SeoRecord", entityId: id, field: "ogMedia" })),
        ];
        const references = [...asset.references, ...directReferences];
        if (references.length > 0) throw new MediaInUseError(references);
        await transaction.mediaAsset.update({
          where: { id: asset.id },
          data: { lifecycleStatus: "TOMBSTONED" },
        });
        await transaction.auditLog.create({
          data: {
            actorId: principal.id,
            action: "media.delete.requested",
            entityType: "MediaAsset",
            entityId: asset.id,
            before: { lifecycleStatus: "ACTIVE", objectKey: asset.objectKey },
            after: { lifecycleStatus: "TOMBSTONED" },
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    return this.cleanupTombstoned(mediaId, principal.id);
  }

  async cleanupTombstoned(mediaId: string, actorId?: string) {
    const asset = await this.database.mediaAsset.findUnique({
      where: { id: mediaId },
      include: {
        derivatives: { select: { objectKey: true } },
        references: { select: { entityType: true, entityId: true, field: true } },
        desktopBanners: { select: { id: true } },
        tabletBanners: { select: { id: true } },
        mobileBanners: { select: { id: true } },
        ogSeoRecords: { select: { id: true } },
      },
    });
    if (!asset) throw new MediaNotFoundError();
    if (asset.lifecycleStatus === "DELETED") return asset;
    if (asset.lifecycleStatus !== "TOMBSTONED") throw new Error("Media asset is not queued for cleanup.");
    const references = [
      ...asset.references,
      ...asset.desktopBanners.map(({ id }) => ({ entityType: "Banner", entityId: id, field: "desktopMedia" })),
      ...asset.tabletBanners.map(({ id }) => ({ entityType: "Banner", entityId: id, field: "tabletMedia" })),
      ...asset.mobileBanners.map(({ id }) => ({ entityType: "Banner", entityId: id, field: "mobileMedia" })),
      ...asset.ogSeoRecords.map(({ id }) => ({ entityType: "SeoRecord", entityId: id, field: "ogMedia" })),
    ];
    if (references.length > 0) throw new MediaInUseError(references);

    await Promise.all([
      this.storage.delete(asset.objectKey),
      ...asset.derivatives.map((derivative) => this.storage.delete(derivative.objectKey)),
    ]);
    return this.database.$transaction(async (transaction) => {
      const result = await transaction.mediaAsset.updateMany({
        where: { id: asset.id, lifecycleStatus: "TOMBSTONED" },
        data: { lifecycleStatus: "DELETED", deletedAt: new Date() },
      });
      const deleted = await transaction.mediaAsset.findUniqueOrThrow({ where: { id: asset.id } });
      if (result.count > 0) await transaction.auditLog.create({
        data: {
          actorId,
          action: "media.delete",
          entityType: "MediaAsset",
          entityId: asset.id,
          before: { lifecycleStatus: "ACTIVE", objectKey: asset.objectKey },
          after: { lifecycleStatus: "DELETED" },
        },
      });
      return deleted;
    });
  }

  async updateMetadata(
    principal: Principal,
    mediaId: string,
    data: { altText?: string | null; category?: string | null },
  ) {
    assertPermission(principal, "media.write");
    const before = await this.database.mediaAsset.findFirst({
      where: { id: mediaId, lifecycleStatus: "ACTIVE" },
    });
    if (!before) throw new MediaNotFoundError();
    if (before.usage === "EDITORIAL_IMAGE" && data.altText !== undefined && !data.altText?.trim()) {
      throw new MediaUsageInvariantError();
    }
    return this.database.$transaction(async (transaction) => {
      const updated = await transaction.mediaAsset.update({ where: { id: mediaId }, data });
      await transaction.auditLog.create({
        data: {
          actorId: principal.id,
          action: "media.update",
          entityType: "MediaAsset",
          entityId: mediaId,
          before: { altText: before.altText, category: before.category },
          after: { altText: updated.altText, category: updated.category },
        },
      });
      return updated;
    });
  }

  async list(principal: Principal, input: { query?: string; cursor?: string; kind?: "image" | "video"; limit: number }) {
    assertPermission(principal, "media.read");
    const assets = await this.database.mediaAsset.findMany({
      where: {
        lifecycleStatus: "ACTIVE",
        ...(input.kind === "image" ? { mimeType: { startsWith: "image/" } } : input.kind === "video" ? { mimeType: { startsWith: "video/" } } : {}),
        ...(input.query
          ? {
              OR: [
                { originalName: { contains: input.query, mode: "insensitive" as const } },
                { altText: { contains: input.query, mode: "insensitive" as const } },
                { category: { contains: input.query, mode: "insensitive" as const } },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: input.limit + 1,
      ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
      include: { _count: { select: { references: true } } },
    });
    const hasMore = assets.length > input.limit;
    const items = hasMore ? assets.slice(0, input.limit) : assets;
    return { items, nextCursor: hasMore ? items.at(-1)?.id ?? null : null };
  }
}
