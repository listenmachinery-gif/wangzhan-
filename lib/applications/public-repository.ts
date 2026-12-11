import "server-only";

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Prisma, type ApplicationEntityType } from "@prisma/client";
import { z } from "zod";

import { buildApplicationsContentDrafts } from "@/lib/applications/content-defaults";
import { parseApplicationContentDocument, type ApplicationContentDocument } from "@/lib/applications/content-schema";
import { parseApplicationsDataset } from "@/lib/applications/dataset-schema";
import type {
  ApplicationPublicContext,
  ApplicationPublicEquipment,
  ApplicationPublicMembership,
} from "@/lib/applications/public-view";
import { db } from "@/lib/db/client";
import { productPublicPath } from "@/lib/products/public-product-url";

export type PublishedApplicationPage = {
  id: string;
  key: string;
  entityType: ApplicationEntityType;
  entityId: string;
  locale: string;
  pathname: string;
  publishedAt: Date;
  updatedAt: Date;
  document: ApplicationContentDocument;
};

type PublicRow = {
  id: string;
  key: string;
  entityType: ApplicationEntityType;
  entityId: string;
  locale: string;
  pathname: string;
  status: string;
  publishedAt: Date | null;
  updatedAt: Date;
  publishedContent: unknown;
};

const listSchema = z.object({
  entityType: z.enum(["HUB", "INDUSTRY_DIRECTORY", "INDUSTRY", "PRODUCT", "PROCESS_DIRECTORY", "PROCESS", "SOLUTION"]).optional(),
  locale: z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/).default("en"),
  limit: z.number().int().min(1).max(100).default(24),
  cursor: z.string().trim().min(1).max(120).optional(),
}).strict();

const publicSelect = {
  id: true,
  key: true,
  entityType: true,
  entityId: true,
  locale: true,
  pathname: true,
  status: true,
  publishedAt: true,
  updatedAt: true,
  publishedContent: true,
} as const;

function localPreviewEnabled() {
  return process.env.NODE_ENV !== "production" && process.env.APPLICATIONS_LOCAL_PREVIEW === "1";
}

let localPreviewDocuments: Promise<Map<string, ApplicationContentDocument>> | null = null;
async function getLocalPreviewDocuments() {
  localPreviewDocuments ??= readFile(resolve(process.cwd(), "prisma/data/applications/zyron-applications-v1.json"), "utf8")
    .then((source) => buildApplicationsContentDrafts(parseApplicationsDataset(JSON.parse(source))))
    .then((drafts) => new Map(drafts.map((draft) => [draft.pathname, draft.content])));
  return localPreviewDocuments;
}

export function parsePublishedApplicationPage(row: PublicRow): PublishedApplicationPage | null {
  if (row.status !== "PUBLISHED" || !row.publishedAt || !row.publishedContent) return null;
  try {
    const document = parseApplicationContentDocument(row.publishedContent);
    if (document.seo.canonical !== row.pathname) return null;
    return {
      id: row.id,
      key: row.key,
      entityType: row.entityType,
      entityId: row.entityId,
      locale: row.locale,
      pathname: row.pathname,
      publishedAt: row.publishedAt,
      updatedAt: row.updatedAt,
      document,
    };
  } catch {
    console.error("Invalid published applications content snapshot", { id: row.id, key: row.key });
    return null;
  }
}

export async function getPublishedApplicationPageByPath(pathname: string, locale = "en") {
  const row = await db.applicationContentDocument.findFirst({
    where: {
      pathname,
      locale,
      status: "PUBLISHED",
      publishedAt: { not: null },
      publishedContent: { not: Prisma.DbNull },
    },
    select: publicSelect,
  }).catch((error) => { if (localPreviewEnabled()) return null; throw error; });
  return row ? parsePublishedApplicationPage(row) : null;
}

export async function getPublishedApplicationPageByEntity(entityType: ApplicationEntityType, entityId: string, locale = "en") {
  const row = await db.applicationContentDocument.findFirst({
    where: {
      entityType,
      entityId,
      locale,
      status: "PUBLISHED",
      publishedAt: { not: null },
      publishedContent: { not: Prisma.DbNull },
    },
    select: publicSelect,
  });
  return row ? parsePublishedApplicationPage(row) : null;
}

export async function listPublishedApplicationPages(rawOptions: {
  entityType?: ApplicationEntityType;
  locale?: string;
  limit?: number;
  cursor?: string;
} = {}) {
  const options = listSchema.parse(rawOptions);
  const rows = await db.applicationContentDocument.findMany({
    where: {
      entityType: options.entityType,
      locale: options.locale,
      status: "PUBLISHED",
      publishedAt: { not: null },
      publishedContent: { not: Prisma.DbNull },
    },
    select: publicSelect,
    orderBy: [{ pathname: "asc" }, { id: "asc" }],
    cursor: options.cursor ? { id: options.cursor } : undefined,
    skip: options.cursor ? 1 : undefined,
    take: options.limit + 1,
  });
  const hasNextPage = rows.length > options.limit;
  const visibleRows = rows.slice(0, options.limit);
  const items = visibleRows.map(parsePublishedApplicationPage).filter((page): page is PublishedApplicationPage => page !== null);
  return { items, nextCursor: hasNextPage ? visibleRows.at(-1)?.id ?? null : null };
}

export async function getPreviewApplicationPageByPath(pathname: string, locale = "en") {
  if (!localPreviewEnabled()) return null;
  const row = await db.applicationContentDocument.findFirst({
    where: { pathname, locale },
    select: {
      id: true,
      key: true,
      entityType: true,
      entityId: true,
      locale: true,
      pathname: true,
      updatedAt: true,
      draftContent: true,
    },
  }).catch(() => null);
  if (!row) {
    const document = (await getLocalPreviewDocuments()).get(pathname);
    if (!document) return null;
    const now = new Date(0);
    return { id: `local-preview:${pathname}`, key: `local-preview:${pathname}`, entityType: ({ APPLICATIONS_HUB: "HUB", INDUSTRY_DIRECTORY: "INDUSTRY_DIRECTORY", INDUSTRY_DETAIL: "INDUSTRY", PRODUCT_APPLICATION: "PRODUCT", PROCESS_DIRECTORY: "PROCESS_DIRECTORY", PROCESS_DETAIL: "PROCESS", SOLUTION_DETAIL: "SOLUTION" } as const)[document.template], entityId: pathname, locale, pathname, publishedAt: now, updatedAt: now, document } satisfies PublishedApplicationPage;
  }
  try {
    return {
      id: row.id,
      key: row.key,
      entityType: row.entityType,
      entityId: row.entityId,
      locale: row.locale,
      pathname: row.pathname,
      publishedAt: row.updatedAt,
      updatedAt: row.updatedAt,
      document: parseApplicationContentDocument(row.draftContent),
    } satisfies PublishedApplicationPage;
  } catch {
    return null;
  }
}

function toEquipment(candidate: {
  id: string;
  processCode: string;
  equipmentNameEn: string;
  catalogProduct: { name: string; slug: string } | null;
  catalogModel: { name: string; product: { name: string; slug: string } } | null;
}): ApplicationPublicEquipment | null {
  const product = candidate.catalogProduct ?? candidate.catalogModel?.product ?? null;
  if (!product) return null;
  return {
    id: candidate.id,
    name: candidate.equipmentNameEn,
    processCode: candidate.processCode,
    catalogHref: productPublicPath(product.slug),
    catalogProductName: product.name,
    catalogModelName: candidate.catalogModel?.name ?? null,
  };
}

export async function getApplicationPublicContext(page: PublishedApplicationPage): Promise<ApplicationPublicContext> {
  const membershipIds = [...new Set(page.document.provenance.sourceMembershipIds)];
  if (membershipIds.length === 0) return { memberships: [], verifiedEquipment: [] };

  const memberships = await db.applicationIndustryProduct.findMany({
    where: {
      id: { in: membershipIds },
      status: "PUBLISHED",
      industry: { status: "PUBLISHED" },
      product: { status: "PUBLISHED" },
    },
    select: {
      id: true,
      sourceNameEn: true,
      material: true,
      industry: { select: { id: true, nameEn: true, slug: true } },
      steps: {
        where: { archivedAt: null },
        select: {
          id: true,
          stageOrder: true,
          alternativeOption: true,
          processCode: true,
          stageDescription: true,
          process: { select: { nameEn: true } },
        },
        orderBy: [{ stageOrder: "asc" }, { alternativeOption: "asc" }, { id: "asc" }],
      },
    },
  }).catch((error) => { if (localPreviewEnabled()) return []; throw error; });
  const membershipOrder = new Map(membershipIds.map((id, index) => [id, index]));
  const publicMemberships: ApplicationPublicMembership[] = memberships
    .map((membership) => ({
      id: membership.id,
      industry: membership.industry,
      sourceNameEn: membership.sourceNameEn,
      material: membership.material,
      steps: membership.steps.map((step) => ({
        id: step.id,
        stageOrder: step.stageOrder,
        alternativeOption: step.alternativeOption,
        processCode: step.processCode,
        name: step.process.nameEn,
        description: step.stageDescription ?? "",
      })),
    }))
    .sort((a, b) => (membershipOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (membershipOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER));

  const candidates = await db.applicationEquipmentCandidate.findMany({
    where: {
      membershipId: { in: publicMemberships.map((membership) => membership.id) },
      verificationStatus: "VERIFIED",
      archivedAt: null,
      OR: [
        { catalogProduct: { is: { status: "PUBLISHED", publishedAt: { not: null } } } },
        { catalogModel: { is: { active: true, product: { status: "PUBLISHED", publishedAt: { not: null } } } } },
      ],
    },
    select: {
      id: true,
      processCode: true,
      equipmentNameEn: true,
      catalogProduct: { select: { name: true, slug: true } },
      catalogModel: { select: { name: true, product: { select: { name: true, slug: true } } } },
    },
    orderBy: [{ processCode: "asc" }, { equipmentNameEn: "asc" }, { id: "asc" }],
  }).catch((error) => { if (localPreviewEnabled()) return []; throw error; });
  const verifiedEquipment = candidates.map(toEquipment).filter((candidate): candidate is ApplicationPublicEquipment => candidate !== null);
  return { memberships: publicMemberships, verifiedEquipment };
}

export async function listApplicationSitemapRecords() {
  const records: Array<{ pathname: string; updatedAt: Date }> = [];
  let cursor: string | undefined;
  do {
    const page = await listPublishedApplicationPages({ limit: 100, cursor });
    records.push(...page.items.filter((item) => item.document.seo.robotsIndex).map((item) => ({ pathname: item.pathname, updatedAt: item.updatedAt })));
    cursor = page.nextCursor ?? undefined;
  } while (cursor);
  return records;
}
