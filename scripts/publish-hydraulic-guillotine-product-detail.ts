import { pathToFileURL } from "node:url";

import type { PrismaClient } from "@prisma/client";

import { can, ROLES, type Principal, type RoleKey } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import {
  HYDRAULIC_GUILLOTINE_RELEASE_FINGERPRINT,
  restoreHydraulicGuillotineProductDetailDocument,
  selectHydraulicGuillotineRecoveryDocument,
} from "@/lib/product-detail/hydraulic-guillotine-content";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";
import { parsePageDocument, PageService } from "@/lib/services/page-service";

const PAGE_SLUG = "product-hydraulic-guillotine-shear";

function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => [key, canonicalJson(item)]));
  }
  return value;
}

function sameValue(left: unknown, right: unknown) {
  return JSON.stringify(canonicalJson(left)) === JSON.stringify(canonicalJson(right));
}

async function publishingPrincipal(database: PrismaClient, email: string): Promise<Principal> {
  const preferred = await database.user.findUnique({ where: { email }, include: { roles: { include: { role: true } } } });
  const candidates = preferred?.isActive ? [preferred] : [];
  const fallbacks = await database.user.findMany({ where: { isActive: true }, include: { roles: { include: { role: true } } }, take: 100 });
  for (const user of [...candidates, ...fallbacks.filter((item) => item.id !== preferred?.id)]) {
    const roles = user.roles.map(({ role }) => role.key).filter((role): role is RoleKey => ROLES.includes(role as RoleKey));
    const principal = { id: user.id, email: user.email, name: user.name, roles } satisfies Principal;
    if (can(principal, "page.write") && can(principal, "page.publish")) return principal;
  }
  throw new Error("No active user has page editing and publishing permission.");
}

function hasReleaseFingerprint(document: ReturnType<typeof parsePageDocument>) {
  return document.nodes.some((node) => node.type === "PRODUCT_DETAIL_PAGE"
    && productDetailPageContentSchema.safeParse(node.content).data?.sourceFingerprint === HYDRAULIC_GUILLOTINE_RELEASE_FINGERPRINT);
}

export async function publishHydraulicGuillotineProductDetail({
  database,
  apply = false,
  editorEmail = "admin@zyroncnc.com",
}: {
  database: PrismaClient;
  apply?: boolean;
  editorEmail?: string;
}) {
  const page = await database.sitePage.findUnique({ where: { slug: PAGE_SLUG } });
  if (!page) throw new Error(`Managed product page not found: ${PAGE_SLUG}`);
  const draft = parsePageDocument(page.draftContent);
  const published = page.publishedContent ? parsePageDocument(page.publishedContent) : null;
  const publishedVersions = await database.pageVersion.findMany({
    where: { pageId: page.id, action: "PUBLISH" },
    select: { snapshot: true },
    orderBy: { version: "desc" },
  });
  const publishedHistory = publishedVersions.flatMap(({ snapshot }) => {
    try {
      return [parsePageDocument(snapshot)];
    } catch {
      return [];
    }
  });
  const recoverySource = published ? selectHydraulicGuillotineRecoveryDocument(published, publishedHistory) : draft;
  const next = restoreHydraulicGuillotineProductDetailDocument(recoverySource);
  const alreadyReleased = Boolean(published && hasReleaseFingerprint(published));
  const alreadyCurrent = alreadyReleased || (sameValue(draft, next) && published && sameValue(published, next));

  if (!apply) {
    return { mode: "dry-run" as const, changed: !alreadyCurrent, pageId: page.id, currentVersion: page.version };
  }
  if (alreadyCurrent) {
    return { mode: "apply" as const, changed: false, pageId: page.id, currentVersion: page.version };
  }

  const principal = await publishingPrincipal(database, editorEmail.trim().toLowerCase());
  const service = new PageService(database, () => undefined);
  const saved = await service.saveDraft(principal, page.id, {
    name: page.name,
    version: page.version,
    document: next,
  });
  const result = await service.publish(principal, page.id, { version: saved.version });
  return { mode: "apply" as const, changed: true, pageId: result.id, currentVersion: result.version };
}

async function main() {
  try {
    const result = await publishHydraulicGuillotineProductDetail({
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
    console.error(error instanceof Error ? error.message : "Hydraulic guillotine publication failed.");
    process.exitCode = 1;
  });
}
