import "server-only";

import { revalidatePath } from "next/cache";
import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

import { can, type Principal } from "@/lib/auth/permissions";
import { CATEGORY_PAGE_COMPONENT_TYPES } from "@/lib/category-page/schemas";
import { db } from "@/lib/db/client";
import { getComponentDefinition } from "@/lib/page-builder/registry";
import { pageDocumentSchema, type PageDocument, type PageNode } from "@/lib/page-builder/schema";
import { syncWsDraftMedia } from "@/lib/product-detail/ws-workpiece-media";
import { WS_SLUG } from "@/lib/product-detail/ws-specs";
import { productDetailPublicationIssues } from "@/lib/product-detail/publishing";
import { productPublicPath } from "@/lib/products/public-product-url";
import { NEWS_CATEGORY_PATHS, newsArticleContentSchema, newsPageSlug, newsPublicPathForPageSlug, readNewsArticleDocument } from "@/lib/news/schema";
import { richText } from "@/lib/news/rich-content";

type Revalidate = (path: string) => void | Promise<void>;

export class PagePermissionError extends Error {}
export class PageNotFoundError extends Error {}
export class PageConflictError extends Error {}
export class PageValidationError extends Error {}

const pageCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  pageType: z.enum(["HOME", "ABOUT", "PRODUCT_INDEX", "CATEGORY", "PRODUCT", "FACTORY", "CASES", "NEWS", "CONTACT", "LANDING", "CUSTOM"]),
  document: z.unknown(),
}).strict();

const pageSaveSchema = z.object({
  version: z.number().int().positive(),
  name: z.string().trim().min(2).max(120).optional(),
  document: z.unknown(),
}).strict();

const versionSchema = z.object({ version: z.number().int().positive() }).strict();
const rollbackSchema = versionSchema.extend({ targetVersion: z.number().int().positive() }).strict();
const listSchema = z.object({ query: z.string().trim().max(120).optional(), status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional() }).strict();

function validateNode(node: PageNode) {
  const definition = getComponentDefinition(node.type);
  if (!definition) throw new PageValidationError(`Unsupported page component: ${node.type}`);
  const result = definition.contentSchema.safeParse(node.content);
  if (!result.success) throw new PageValidationError(`Invalid content for ${node.type}: ${result.error.message}`);
  node.children?.forEach(validateNode);
}

export function parsePageDocument(raw: unknown): PageDocument {
  const document = pageDocumentSchema.parse(raw);
  document.nodes.forEach(validateNode);
  return document;
}

const categoryPageComponentTypes = new Set<string>(CATEGORY_PAGE_COMPONENT_TYPES);
const singleInstanceCategoryTypes = new Set<string>(["CATEGORY_HERO", "CATEGORY_STICKY_NAV", "CATEGORY_SHEARING_SELECTOR"]);

export function validateCategoryPageDocument(document: PageDocument) {
  const anchors = new Set<string>();
  const componentTypes = new Set<string>();

  for (const node of document.nodes) {
    if (!categoryPageComponentTypes.has(node.type)) {
      throw new PageValidationError(`Unsupported category page component: ${node.type}`);
    }
    if (node.children?.length) {
      throw new PageValidationError("Category page modules cannot contain nested page modules.");
    }
    if (singleInstanceCategoryTypes.has(node.type) && componentTypes.has(node.type)) {
      throw new PageValidationError(`A category page may contain only one ${node.type} module.`);
    }
    componentTypes.add(node.type);

    const anchorId = (node.content as { anchorId?: unknown }).anchorId;
    if (typeof anchorId !== "string" || !anchorId) {
      throw new PageValidationError(`Category page module ${node.type} requires an anchor.`);
    }
    if (anchors.has(anchorId)) {
      throw new PageValidationError(`Duplicate category page anchor: ${anchorId}`);
    }
    anchors.add(anchorId);
  }
}

function validateDocumentForPageType(pageType: string, pageSlug: string, document: PageDocument, forPublication = false) {
  if (pageType === "CATEGORY") validateCategoryPageDocument(document);
  if (pageType === "PRODUCT" && forPublication) {
    const issues = productDetailPublicationIssues(document, pageSlug);
    if (issues.length) throw new PageValidationError(issues.join(" "));
  }
  if (pageType === "NEWS" && pageSlug.startsWith("news-")) {
    const articleNodes = document.nodes.filter((node) => node.type === "NEWS_ARTICLE");
    if (document.nodes.length !== 1 || articleNodes.length !== 1 || articleNodes[0].children?.length) {
      throw new PageValidationError("A news article requires exactly one NEWS_ARTICLE component.");
    }
    const article = newsArticleContentSchema.safeParse(articleNodes[0].content);
    if (!article.success) throw new PageValidationError(`Invalid news article: ${article.error.message}`);
    if (forPublication && (
      article.data.excerpt.startsWith("Add a concise summary for this ") ||
      (article.data.body ? !richText(article.data.body.document).trim() : article.data.blocks.some((block) =>
        block.type === "paragraph" && block.text === "Write the article introduction here."
      ))
    )) throw new PageValidationError("请填写正式摘要和正文后再发布。");
  }
}

async function assertAvailableNewsSlug(transaction: Prisma.TransactionClient, slug: string, exceptId?: string) {
  const rows = await transaction.sitePage.findMany({
    where: { pageType: "NEWS", slug: { startsWith: "news-" }, id: exceptId ? { not: exceptId } : undefined },
    select: { slug: true, draftContent: true, publishedContent: true },
  });
  if (rows.some((row) => row.slug === newsPageSlug(slug) || [row.draftContent, row.publishedContent].some((snapshot) => {
    const article = readNewsArticleDocument(snapshot);
    return article?.slug === slug || article?.slugHistory?.includes(slug);
  }))) throw new PageValidationError("此新闻网址已被现有文章或历史链接占用。");
}

function json(document: PageDocument) {
  return document as unknown as Prisma.InputJsonValue;
}

type PageMediaPointer = { id: string; field: string };

function pageMediaPointers(value: unknown, path: Array<string | number> = []): PageMediaPointer[] {
  if (typeof value === "string") {
    const match = value.match(/^\/api\/media\/([^/?#]+)$/);
    if (!match) return [];
    try {
      return [{ id: decodeURIComponent(match[1]), field: path.join(".") }];
    } catch {
      throw new PageValidationError("A page contains an invalid media reference.");
    }
  }
  if (Array.isArray(value)) return value.flatMap((item, index) => pageMediaPointers(item, [...path, index]));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => pageMediaPointers(item, [...path, key]));
  }
  return [];
}

async function syncPageMediaReferences(
  transaction: Prisma.TransactionClient,
  pageId: string,
  snapshots: Array<{ scope: "draft" | "published" | "scheduled"; document: PageDocument }>,
) {
  const pointers = snapshots.flatMap(({ scope, document }) => pageMediaPointers(document).map((pointer) => ({
    ...pointer,
    field: `${scope}:${pointer.field}`,
  })));
  const mediaIds = [...new Set(pointers.map((pointer) => pointer.id))];
  const assets = mediaIds.length ? await transaction.mediaAsset.findMany({
    where: { id: { in: mediaIds }, lifecycleStatus: "ACTIVE" },
    select: { id: true },
  }) : [];
  const activeIds = new Set(assets.map((asset) => asset.id));
  if (mediaIds.some((id) => !activeIds.has(id))) {
    throw new PageValidationError("One or more page media assets do not exist or are not active.");
  }
  await transaction.mediaReference.deleteMany({ where: { entityType: "SitePage", entityId: pageId } });
  if (pointers.length) {
    await transaction.mediaReference.createMany({
      data: pointers.map((pointer) => ({
        mediaAssetId: pointer.id,
        entityType: "SitePage",
        entityId: pageId,
        field: pointer.field,
      })),
      skipDuplicates: true,
    });
  }
}

async function latestPendingNewsSchedule(transaction: Prisma.TransactionClient, page: {
  id: string; pageType: string; publishedAt: Date | null; publishedVersion: number | null;
}) {
  if (page.pageType !== "NEWS" || !page.publishedAt) return null;
  return transaction.pageVersion.findFirst({
    where: { pageId: page.id, action: "SCHEDULE", version: { gt: page.publishedVersion ?? 0 }, publishedAt: { not: null } },
    orderBy: { version: "desc" },
    select: { version: true, snapshot: true, publishedAt: true },
  });
}

export function publicPathsForPageSlug(slug: string) {
  if (slug === "home") return ["/"];
  if (slug === "products") return ["/products"];
  if (slug === "company") return ["/factory"];
  if (slug.startsWith("product-") && slug.length > "product-".length) {
    return [productPublicPath(slug.slice("product-".length)), "/products"];
  }
  if (slug.startsWith("series-") && slug.length > "series-".length) {
    return [`/products/series/${slug.slice("series-".length)}`, "/products"];
  }
  if (slug.startsWith("news-") && slug.length > "news-".length) {
    return [newsPublicPathForPageSlug(slug), "/", "/news", ...Object.values(NEWS_CATEGORY_PATHS), "/sitemap.xml"];
  }
  return [`/${slug}`];
}

function uniqueError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export function isPageTransactionConflict(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2034";
}

function throwPageTransactionError(error: unknown): never {
  if (isPageTransactionConflict(error)) {
    throw new PageConflictError("Page changed concurrently. Reload before retrying.");
  }
  throw error;
}

export class PageService {
  constructor(private readonly database: PrismaClient = db, private readonly revalidate: Revalidate = revalidatePath) {}

  async list(principal: Principal, rawQuery: unknown = {}) {
    if (!can(principal, "page.read")) throw new PagePermissionError("Page read permission is required.");
    const query = listSchema.parse(rawQuery);
    return this.database.sitePage.findMany({
      where: {
        status: query.status,
        OR: query.query ? [{ name: { contains: query.query, mode: "insensitive" } }, { slug: { contains: query.query, mode: "insensitive" } }] : undefined,
      },
      select: { id: true, name: true, slug: true, pageType: true, status: true, version: true, publishedVersion: true, publishedAt: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
  }

  async get(principal: Principal, id: string) {
    if (!can(principal, "page.read")) throw new PagePermissionError("Page read permission is required.");
    const page = await this.database.sitePage.findUnique({ where: { id } });
    if (!page) throw new PageNotFoundError("Page was not found.");
    if (page.slug === `product-${WS_SLUG}`) {
      const draft = await syncWsDraftMedia(parsePageDocument(page.draftContent),
        page.publishedContent ? parsePageDocument(page.publishedContent) : undefined, this.database);
      return { ...page, draftContent: json(draft) };
    }
    return page;
  }

  async getBySlug(principal: Principal, slug: string) {
    if (!can(principal, "page.read")) throw new PagePermissionError("Page read permission is required.");
    return this.database.sitePage.findUnique({ where: { slug } });
  }

  async create(principal: Principal, rawInput: unknown) {
    if (!can(principal, "page.write")) throw new PagePermissionError("Page write permission is required.");
    const input = pageCreateSchema.parse(rawInput);
    const document = parsePageDocument(input.document);
    validateDocumentForPageType(input.pageType, input.slug, document);
    try {
      return await this.database.$transaction(async (transaction) => {
        if (input.pageType === "NEWS" && input.slug.startsWith("news-")) {
          const article = readNewsArticleDocument(document);
          if (!article || newsPageSlug(article.slug) !== input.slug) throw new PageValidationError("新闻地址与草稿地址不一致。");
          await assertAvailableNewsSlug(transaction, article.slug);
        }
        const page = await transaction.sitePage.create({
          data: { name: input.name, slug: input.slug, pageType: input.pageType, draftContent: json(document) },
        });
        await syncPageMediaReferences(transaction, page.id, [{ scope: "draft", document }]);
        await transaction.pageVersion.create({ data: { pageId: page.id, version: 1, snapshot: json(document), action: "CREATE", createdById: principal.id } });
        await transaction.auditLog.create({ data: { actorId: principal.id, action: "page.create", entityType: "SitePage", entityId: page.id, after: { slug: page.slug, version: page.version } } });
        return page;
      }, input.pageType === "NEWS" ? { isolationLevel: Prisma.TransactionIsolationLevel.Serializable } : {});
    } catch (error) {
      if (uniqueError(error)) throw new PageValidationError("A page with this slug already exists.");
      throw error;
    }
  }

  async saveDraft(principal: Principal, id: string, rawInput: unknown) {
    if (!can(principal, "page.write")) throw new PagePermissionError("Page write permission is required.");
    const input = pageSaveSchema.parse(rawInput);
    const document = parsePageDocument(input.document);
    try {
      return await this.database.$transaction(async (transaction) => {
      const current = await transaction.sitePage.findUnique({ where: { id } });
      if (!current) throw new PageNotFoundError("Page was not found.");
      if (current.pageType === "NEWS" && current.status === "ARCHIVED") throw new PageValidationError("请先将新闻从回收站恢复。");
      validateDocumentForPageType(current.pageType, current.slug, document);
      const article = current.pageType === "NEWS" ? readNewsArticleDocument(document) : null;
      if (article && newsPageSlug(article.slug) !== current.slug) await assertAvailableNewsSlug(transaction, article.slug, id);
      const nextVersion = current.version + 1;
      const changed = await transaction.sitePage.updateMany({
        where: { id, version: input.version },
        data: { name: input.name, draftContent: json(document), status: "DRAFT", version: { increment: 1 } },
      });
      if (changed.count !== 1) throw new PageConflictError("Page changed. Reload before saving.");
      const scheduled = await latestPendingNewsSchedule(transaction, current);
      await syncPageMediaReferences(transaction, id, [
        { scope: "draft", document },
        ...(current.publishedContent ? [{ scope: "published" as const, document: parsePageDocument(current.publishedContent) }] : []),
        ...(scheduled ? [{ scope: "scheduled" as const, document: parsePageDocument(scheduled.snapshot) }] : []),
      ]);
      await transaction.pageVersion.create({ data: { pageId: id, version: nextVersion, snapshot: json(document), action: "SAVE", createdById: principal.id } });
      const updated = await transaction.sitePage.findUniqueOrThrow({ where: { id } });
      await transaction.auditLog.create({ data: { actorId: principal.id, action: "page.save", entityType: "SitePage", entityId: id, before: { version: current.version }, after: { version: updated.version } } });
      return updated;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      throwPageTransactionError(error);
    }
  }

  async publish(principal: Principal, id: string, rawInput: unknown) {
    if (!can(principal, "page.publish")) throw new PagePermissionError("Page publish permission is required.");
    const input = versionSchema.parse(rawInput);
    let page;
    try {
      page = await this.database.$transaction(async (transaction) => {
      const current = await transaction.sitePage.findUnique({ where: { id } });
      if (!current) throw new PageNotFoundError("Page was not found.");
      if (current.pageType === "NEWS" && current.status === "ARCHIVED") throw new PageValidationError("请先将新闻从回收站恢复。");
      const syncWs = current.slug === `product-${WS_SLUG}`;
      let document = parsePageDocument(current.draftContent);
      if (syncWs) {
        document = await syncWsDraftMedia(document,
          current.publishedContent ? parsePageDocument(current.publishedContent) : undefined, transaction);
      }
      validateDocumentForPageType(current.pageType, current.slug, document, true);
      const article = current.pageType === "NEWS" ? readNewsArticleDocument(document) : null;
      let publicSlug = current.slug;
      let keepPublished: { document: PageDocument; version: number | null; publishedAt: Date } | null = null;
      let scheduledFor: Date | null = null;
      if (article) {
        publicSlug = newsPageSlug(article.slug);
        await assertAvailableNewsSlug(transaction, article.slug, id);
        const existingSchedule = await latestPendingNewsSchedule(transaction, current);
        const activated = existingSchedule?.publishedAt && existingSchedule.publishedAt <= new Date() ? existingSchedule : null;
        const existingSnapshot = activated?.snapshot ?? current.publishedContent;
        const published = readNewsArticleDocument(existingSnapshot);
        if (published && current.publishedAt && article.scheduledAt && Date.parse(article.scheduledAt) > Date.now()) {
          if (publicSlug !== current.slug) throw new PageValidationError("定时更新时请保留当前网址，改址可单独发布。");
          keepPublished = {
            document: parsePageDocument(existingSnapshot),
            version: activated?.version ?? current.publishedVersion,
            publishedAt: activated?.publishedAt ?? current.publishedAt,
          };
          scheduledFor = new Date(article.scheduledAt);
        }
        const slugHistory = [...new Set([...(published?.slugHistory ?? []), ...(published ? [published.slug] : [])])]
          .filter((slug) => slug !== article.slug);
        document = parsePageDocument({ ...document, nodes: [{ ...document.nodes[0], content: { ...article, slugHistory } }] });
      }
      const nextVersion = current.version + 1;
      const publishedAt = new Date();
      const changed = await transaction.sitePage.updateMany({
        where: { id, version: input.version },
        data: {
          status: "PUBLISHED", publishedContent: json(keepPublished?.document ?? document),
          publishedVersion: keepPublished ? keepPublished.version : nextVersion,
          publishedAt: keepPublished?.publishedAt ?? publishedAt, version: { increment: 1 },
          ...(article ? { slug: publicSlug, draftContent: json(document) } : syncWs ? { draftContent: json(document) } : {}),
        },
      });
      if (changed.count !== 1) throw new PageConflictError("Page changed. Reload before publishing.");
      await syncPageMediaReferences(transaction, id, [
        { scope: "draft", document },
        { scope: "published", document: keepPublished?.document ?? document },
        ...(scheduledFor ? [{ scope: "scheduled" as const, document }] : []),
      ]);
      await transaction.pageVersion.create({ data: { pageId: id, version: nextVersion, snapshot: json(document), action: scheduledFor ? "SCHEDULE" : "PUBLISH", createdById: principal.id, publishedAt: scheduledFor ?? publishedAt } });
      const updated = await transaction.sitePage.findUniqueOrThrow({ where: { id } });
      await transaction.auditLog.create({ data: { actorId: principal.id, action: "page.publish", entityType: "SitePage", entityId: id, before: { status: current.status, version: current.version }, after: { status: updated.status, version: updated.version, publishedVersion: updated.publishedVersion } } });
      return updated;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      throwPageTransactionError(error);
    }
    try {
      await Promise.all(publicPathsForPageSlug(page.slug).map((path) => this.revalidate(path)));
    } catch (error) {
      console.error("Page published but cache invalidation failed", error instanceof Error ? error.message : "UnknownError");
    }
    return page;
  }

  async versions(principal: Principal, id: string) {
    if (!can(principal, "page.read")) throw new PagePermissionError("Page read permission is required.");
    const exists = await this.database.sitePage.count({ where: { id } });
    if (!exists) throw new PageNotFoundError("Page was not found.");
    return this.database.pageVersion.findMany({
      where: { pageId: id },
      select: { id: true, version: true, action: true, snapshot: true, createdAt: true, publishedAt: true, createdBy: { select: { id: true, name: true, email: true } } },
      orderBy: { version: "desc" },
    });
  }

  async rollback(principal: Principal, id: string, rawInput: unknown) {
    if (!can(principal, "page.write")) throw new PagePermissionError("Page write permission is required.");
    const input = rollbackSchema.parse(rawInput);
    try {
      return await this.database.$transaction(async (transaction) => {
      const [current, target] = await Promise.all([
        transaction.sitePage.findUnique({ where: { id } }),
        transaction.pageVersion.findUnique({ where: { pageId_version: { pageId: id, version: input.targetVersion } } }),
      ]);
      if (!current || !target) throw new PageNotFoundError("Page or target version was not found.");
      if (current.pageType === "NEWS" && current.status === "ARCHIVED") throw new PageValidationError("请先将新闻从回收站恢复。");
      const document = parsePageDocument(target.snapshot);
      validateDocumentForPageType(current.pageType, current.slug, document);
      const nextVersion = current.version + 1;
      const changed = await transaction.sitePage.updateMany({
        where: { id, version: input.version },
        data: { draftContent: json(document), status: "DRAFT", version: { increment: 1 } },
      });
      if (changed.count !== 1) throw new PageConflictError("Page changed. Reload before rolling back.");
      const scheduled = await latestPendingNewsSchedule(transaction, current);
      await syncPageMediaReferences(transaction, id, [
        { scope: "draft", document },
        ...(current.publishedContent ? [{ scope: "published" as const, document: parsePageDocument(current.publishedContent) }] : []),
        ...(scheduled ? [{ scope: "scheduled" as const, document: parsePageDocument(scheduled.snapshot) }] : []),
      ]);
      await transaction.pageVersion.create({ data: { pageId: id, version: nextVersion, snapshot: json(document), action: "ROLLBACK", createdById: principal.id } });
      const updated = await transaction.sitePage.findUniqueOrThrow({ where: { id } });
      await transaction.auditLog.create({ data: { actorId: principal.id, action: "page.rollback", entityType: "SitePage", entityId: id, before: { version: current.version }, after: { version: updated.version, targetVersion: input.targetVersion } } });
      return updated;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      throwPageTransactionError(error);
    }
  }
}
