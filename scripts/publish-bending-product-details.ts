import { pathToFileURL } from "node:url";

import type { PrismaClient } from "@prisma/client";

import { can, ROLES, type Principal, type RoleKey } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import {
  BENDING_GUILLOTINE_TARGETS,
  cloneGuillotineContentForBendingMachine,
  isBendingProductDetailReleaseApplied,
} from "@/lib/product-detail/bending-guillotine-content";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";
import { parsePageDocument, PageService } from "@/lib/services/page-service";

const SOURCE_PAGE_SLUG = "product-hydraulic-guillotine-shear";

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

export async function publishBendingProductDetails({
  database,
  apply = false,
  editorEmail = "admin@zyroncnc.com",
}: {
  database: PrismaClient;
  apply?: boolean;
  editorEmail?: string;
}) {
  const sourcePage = await database.sitePage.findUnique({ where: { slug: SOURCE_PAGE_SLUG } });
  if (!sourcePage?.publishedContent) {
    throw new Error(`Published source page not found: ${SOURCE_PAGE_SLUG}`);
  }
  const source = productContent(parsePageDocument(sourcePage.publishedContent));
  let principal: Principal | null = null;
  const service = new PageService(database, () => undefined);
  const results = [];

  for (const targetConfig of BENDING_GUILLOTINE_TARGETS) {
    const pageSlug = `product-${targetConfig.slug}`;
    const targetPage = await database.sitePage.findUnique({ where: { slug: pageSlug } });
    if (!targetPage?.publishedContent) {
      results.push({ slug: targetConfig.slug, status: "missing" as const, changed: false });
      continue;
    }

    const targetDraft = parsePageDocument(targetPage.draftContent);
    const targetPublished = parsePageDocument(targetPage.publishedContent);
    const target = productContent(targetPublished);
    const technical = target.sections["technical-specifications"];

    if (isBendingProductDetailReleaseApplied(target)) {
      results.push({
        slug: targetConfig.slug,
        status: "current" as const,
        changed: false,
        technicalColumns: technical.columns.length,
        technicalRows: technical.rows.length,
      });
      continue;
    }
    if (!sameValue(targetDraft, targetPublished)) {
      results.push({
        slug: targetConfig.slug,
        status: "protected-unpublished-draft" as const,
        changed: false,
        technicalColumns: technical.columns.length,
        technicalRows: technical.rows.length,
      });
      continue;
    }

    const nextContent = cloneGuillotineContentForBendingMachine(source, target);
    const nextDocument = replaceProductContent(targetDraft, nextContent);
    if (!apply) {
      results.push({
        slug: targetConfig.slug,
        status: "ready" as const,
        changed: !sameValue(targetDraft, nextDocument),
        technicalColumns: technical.columns.length,
        technicalRows: technical.rows.length,
      });
      continue;
    }

    principal ??= await publishingPrincipal(database, editorEmail.trim().toLowerCase());
    const saved = await service.saveDraft(principal, targetPage.id, {
      name: targetPage.name,
      version: targetPage.version,
      document: nextDocument,
    });
    const published = await service.publish(principal, targetPage.id, { version: saved.version });
    results.push({
      slug: targetConfig.slug,
      status: "published" as const,
      changed: true,
      pageId: published.id,
      technicalColumns: technical.columns.length,
      technicalRows: technical.rows.length,
    });
  }

  return {
    mode: apply ? "apply" as const : "dry-run" as const,
    sourceSlug: SOURCE_PAGE_SLUG,
    targetCount: BENDING_GUILLOTINE_TARGETS.length,
    results,
  };
}

async function main() {
  try {
    const result = await publishBendingProductDetails({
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
    console.error(error instanceof Error ? error.message : "Bending product detail publication failed.");
    process.exitCode = 1;
  });
}
