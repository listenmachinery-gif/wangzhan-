import { pathToFileURL } from "node:url";

import type { PrismaClient } from "@prisma/client";

import { can, ROLES, type Principal, type RoleKey } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import {
  cloneGuillotineContentForEnergySavingElectricShear,
  isEnergySavingElectricShearReleaseApplied,
} from "@/lib/product-detail/energy-saving-electric-content";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";
import { parsePageDocument, PageService } from "@/lib/services/page-service";

const SOURCE_PAGE_SLUG = "product-hydraulic-guillotine-shear";
const TARGET_PAGE_SLUG = "product-energy-saving-electric-shearing-machine";

function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalJson(item)]),
    );
  }
  return value;
}

function sameValue(left: unknown, right: unknown) {
  return JSON.stringify(canonicalJson(left)) === JSON.stringify(canonicalJson(right));
}

function productContent(document: ReturnType<typeof parsePageDocument>) {
  const node = document.nodes.find((item) => item.type === "PRODUCT_DETAIL_PAGE");
  return productDetailPageContentSchema.parse(node?.content);
}

function replaceProductContent(
  document: ReturnType<typeof parsePageDocument>,
  content: ReturnType<typeof productContent>,
) {
  return parsePageDocument({
    ...document,
    nodes: document.nodes.map((node) => node.type === "PRODUCT_DETAIL_PAGE"
      ? { ...node, content }
      : node),
  });
}

async function publishingPrincipal(database: PrismaClient, email: string): Promise<Principal> {
  const preferred = await database.user.findUnique({
    where: { email },
    include: { roles: { include: { role: true } } },
  });
  const candidates = preferred?.isActive ? [preferred] : [];
  const fallbacks = await database.user.findMany({
    where: { isActive: true },
    include: { roles: { include: { role: true } } },
    take: 100,
  });
  for (const user of [...candidates, ...fallbacks.filter((item) => item.id !== preferred?.id)]) {
    const roles = user.roles
      .map(({ role }) => role.key)
      .filter((role): role is RoleKey => ROLES.includes(role as RoleKey));
    const principal = { id: user.id, email: user.email, name: user.name, roles } satisfies Principal;
    if (can(principal, "page.write") && can(principal, "page.publish")) return principal;
  }
  throw new Error("No active user has page editing and publishing permission.");
}

export async function publishEnergySavingElectricProductDetail({
  database,
  apply = false,
  editorEmail = "admin@zyroncnc.com",
}: {
  database: PrismaClient;
  apply?: boolean;
  editorEmail?: string;
}) {
  const [sourcePage, targetPage] = await Promise.all([
    database.sitePage.findUnique({ where: { slug: SOURCE_PAGE_SLUG } }),
    database.sitePage.findUnique({ where: { slug: TARGET_PAGE_SLUG } }),
  ]);
  if (!sourcePage?.publishedContent) {
    throw new Error(`Published source page not found: ${SOURCE_PAGE_SLUG}`);
  }
  if (!targetPage) {
    throw new Error(`Managed target page not found: ${TARGET_PAGE_SLUG}`);
  }

  const sourceDocument = parsePageDocument(sourcePage.publishedContent);
  const targetDraft = parsePageDocument(targetPage.draftContent);
  const targetPublished = targetPage.publishedContent
    ? parsePageDocument(targetPage.publishedContent)
    : null;
  if (!targetPublished) {
    throw new Error(`Published target page not found: ${TARGET_PAGE_SLUG}`);
  }
  const source = productContent(sourceDocument);
  const target = productContent(targetPublished);
  const technical = target.sections["technical-specifications"];

  if (isEnergySavingElectricShearReleaseApplied(target)) {
    return {
      mode: apply ? "apply" as const : "dry-run" as const,
      changed: false,
      pageId: targetPage.id,
      currentVersion: targetPage.version,
      technicalColumns: technical.columns.length,
      technicalRows: technical.rows.length,
    };
  }
  if (!sameValue(targetDraft, targetPublished)) {
    throw new Error(
      `The target page has unpublished changes. Publish or discard them before running the one-time sync: ${TARGET_PAGE_SLUG}`,
    );
  }

  const nextContent = cloneGuillotineContentForEnergySavingElectricShear(source, target);
  const nextDocument = replaceProductContent(targetDraft, nextContent);
  const alreadyCurrent = sameValue(targetDraft, nextDocument)
    && sameValue(targetPublished, nextDocument);

  if (!apply || alreadyCurrent) {
    return {
      mode: apply ? "apply" as const : "dry-run" as const,
      changed: !alreadyCurrent,
      pageId: targetPage.id,
      currentVersion: targetPage.version,
      technicalColumns: technical.columns.length,
      technicalRows: technical.rows.length,
    };
  }

  const principal = await publishingPrincipal(database, editorEmail.trim().toLowerCase());
  const service = new PageService(database, () => undefined);
  const saved = await service.saveDraft(principal, targetPage.id, {
    name: targetPage.name,
    version: targetPage.version,
    document: nextDocument,
  });
  const published = await service.publish(principal, targetPage.id, { version: saved.version });
  return {
    mode: "apply" as const,
    changed: true,
    pageId: published.id,
    currentVersion: published.version,
    technicalColumns: technical.columns.length,
    technicalRows: technical.rows.length,
  };
}

async function main() {
  try {
    const result = await publishEnergySavingElectricProductDetail({
      database: db,
      apply: process.argv.includes("--apply"),
      editorEmail: process.env.TARGET_ADMIN_EMAIL ?? "admin@zyroncnc.com",
    });
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Energy-saving electric shear publication failed.");
    process.exitCode = 1;
  });
}
