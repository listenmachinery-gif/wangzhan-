import { pathToFileURL } from "node:url";

import type { PrismaClient } from "@prisma/client";

import { ROLES, type Principal, type RoleKey } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { parseNavigationSnapshot, type NavigationNode, type NavigationSnapshot } from "@/lib/navigation/schema";
import { NavigationService } from "@/lib/services/navigation-service";

const RELEASE_APPROVAL = "APPROVED_2026_12_07";
const APPLICATIONS_NODE: NavigationNode = {
  id: "applications",
  kind: "LINK",
  label: "APPLICATIONS",
  href: "/applications",
  visible: true,
};

type MigrationEnvironment = Record<string, string | undefined>;

function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => [key, canonicalJson(item)]));
  }
  return value;
}

function sameDocument(left: unknown, right: unknown) {
  return JSON.stringify(canonicalJson(left)) === JSON.stringify(canonicalJson(right));
}

export function migrateApplicationsNavigationSnapshot(snapshot: NavigationSnapshot): NavigationSnapshot {
  let inserted = false;
  const primary: NavigationNode[] = [];
  for (const node of snapshot.primary) {
    const isShowcase = node.id === "showcase" || node.label.toUpperCase() === "SHOWCASE" || node.href === "/showcase";
    const isApplications = node.id === "applications" || node.href === "/applications";
    if (isShowcase || isApplications) {
      if (!inserted) {
        primary.push({ ...APPLICATIONS_NODE, visible: node.visible });
        inserted = true;
      }
      continue;
    }
    primary.push(structuredClone(node));
  }
  if (!inserted) {
    const contactIndex = primary.findIndex((node) => node.id === "contact");
    primary.splice(contactIndex >= 0 ? contactIndex : primary.length, 0, { ...APPLICATIONS_NODE });
  }
  return parseNavigationSnapshot({ ...structuredClone(snapshot), primary });
}

async function productionPrincipal(database: PrismaClient, email: string): Promise<Principal> {
  const user = await database.user.findUnique({ where: { email }, include: { roles: { include: { role: true } } } });
  if (!user || !user.isActive) throw new Error(`Active navigation administrator not found: ${email}`);
  const roles = user.roles.map(({ role }) => role.key).filter((role): role is RoleKey => ROLES.includes(role as RoleKey));
  if (!roles.length) throw new Error(`Navigation administrator has no recognized role: ${email}`);
  return { id: user.id, email: user.email, name: user.name, roles };
}

export async function migrateApplicationsNavigation({
  database,
  env,
  revalidate = () => undefined,
}: {
  database: PrismaClient;
  env: MigrationEnvironment;
  revalidate?: (path: string) => void | Promise<void>;
}) {
  if (env.VERCEL_ENV !== "production" || env.ZYRON_APPLICATIONS_NAVIGATION_RELEASE !== RELEASE_APPROVAL) {
    throw new Error("Applications navigation production approval gate is closed; no content was changed.");
  }
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required for the Applications navigation migration.");

  const email = env.TARGET_ADMIN_EMAIL?.trim().toLowerCase() || "admin@zyroncnc.com";
  const principal = await productionPrincipal(database, email);
  const service = new NavigationService(database, revalidate);
  let record = await service.get(principal);
  const currentDraft = parseNavigationSnapshot(record.draftContent);
  const migrated = migrateApplicationsNavigationSnapshot(currentDraft);
  const currentPublished = record.publishedContent ? parseNavigationSnapshot(record.publishedContent) : null;

  if (currentPublished && record.status === "PUBLISHED" && sameDocument(currentPublished, migrated) && sameDocument(currentDraft, migrated)) {
    return { changed: false, version: record.version };
  }
  if (!sameDocument(currentDraft, migrated) || record.version === 0) {
    record = await service.saveDraft(principal, { version: record.version, document: migrated });
  }
  const published = await service.publish(principal, { version: record.version });
  return { changed: true, version: published.version };
}

async function main() {
  try {
    const result = await migrateApplicationsNavigation({ database: db, env: process.env });
    console.log(`Applications navigation ${result.changed ? "published" : "already current"}: version=${result.version}`);
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Applications navigation migration failed.");
    process.exitCode = 1;
  });
}
