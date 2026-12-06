import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import { Prisma, PrismaClient, type PublicationStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

import { buildApplicationsContentDrafts } from "@/lib/applications/content-defaults";
import type { ApplicationContentDocument, ApplicationContentDraft } from "@/lib/applications/content-schema";
import { parseApplicationsDataset } from "@/lib/applications/dataset-schema";

export type ExistingApplicationsContent = { key: string; pathname: string; draftContent: unknown };
export type ApplicationsContentSeedPlan = { write: false; create: ApplicationContentDraft[]; preserve: ExistingApplicationsContent[]; update: never[] };

export function buildApplicationsContentSeedPlan(drafts: ApplicationContentDraft[], existing: ExistingApplicationsContent[]): ApplicationsContentSeedPlan {
  const existingByKey = new Map(existing.map((entry) => [entry.key, entry]));
  return { write: false, create: drafts.filter((draft) => !existingByKey.has(draft.key)), preserve: drafts.flatMap((draft) => existingByKey.get(draft.key) ?? []), update: [] };
}

function option(name: string) { const prefix = `${name}=`; return process.argv.find((value) => value.startsWith(prefix))?.slice(prefix.length); }
function hasFlag(name: string) { return process.argv.includes(name); }
function productionLike(url: string) { return /neon\.tech|supabase\.co|amazonaws\.com|render\.com|railway\.app/i.test(url) || process.env.VERCEL_ENV === "production"; }
function publishable(document: ApplicationContentDocument): ApplicationContentDocument { return { ...document, seo: { ...document.seo, robotsIndex: true } }; }
function json(value: unknown) { return value as Prisma.InputJsonValue; }
function chunks<T>(items: T[], size = 100) { const result: T[][] = []; for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size)); return result; }

async function seed(database: PrismaClient, drafts: ApplicationContentDraft[], publish: boolean) {
  const existing = await database.applicationContentDocument.findMany({ select: { key: true, pathname: true, draftContent: true } });
  const plan = buildApplicationsContentSeedPlan(drafts, existing);
  if (plan.create.length === 0) return { created: 0, preserved: plan.preserve.length, published: 0 };
  const actorEmail = (process.env.TARGET_ADMIN_EMAIL || "admin@zyroncnc.com").trim().toLowerCase();
  const actor = await database.user.findUnique({ where: { email: actorEmail }, select: { id: true } });
  if (!actor) throw new Error(`Applications content seed actor not found: ${actorEmail}`);
  const now = new Date();
  await database.$transaction(async (tx) => {
    const documents = plan.create.map((draft) => {
      const content = publish ? publishable(draft.content) : draft.content;
      return {
        id: randomUUID(),
        key: draft.key, entityType: draft.entityType, entityId: draft.entityId, locale: draft.locale, pathname: draft.pathname,
        draftContent: json(content), publishedContent: publish ? json(content) : Prisma.DbNull,
        status: (publish ? "PUBLISHED" : "DRAFT") as PublicationStatus,
        version: 1, publishedVersion: publish ? 1 : null, publishedAt: publish ? now : null,
        createdAt: now, updatedAt: now,
        content,
      };
    });
    for (const rows of chunks(documents)) {
      await tx.applicationContentDocument.createMany({ data: rows.map(({ content: _content, ...document }) => document) });
    }
    const versions = documents.map((document) => ({
      id: randomUUID(), documentId: document.id, version: 1, snapshot: json(document.content),
      action: publish ? "PUBLISH" : "CREATE", createdById: actor.id, createdAt: now,
      publishedAt: publish ? now : null,
    }));
    for (const rows of chunks(versions)) await tx.applicationContentVersion.createMany({ data: rows });
    const audits = documents.map((document) => ({
      id: randomUUID(), actorId: actor.id,
      action: publish ? "applications.seed.publish" : "applications.seed.create",
      entityType: "ApplicationContentDocument", entityId: document.id,
      after: json({ key: document.key, pathname: document.pathname, version: 1 }), createdAt: now,
    }));
    for (const rows of chunks(audits)) await tx.auditLog.createMany({ data: rows });
    if (publish) {
      await Promise.all([
        tx.applicationIndustry.updateMany({ where: { archivedAt: null }, data: { status: "PUBLISHED" } }),
        tx.applicationProduct.updateMany({ where: { archivedAt: null }, data: { status: "PUBLISHED" } }),
        tx.applicationIndustryProduct.updateMany({ where: { archivedAt: null }, data: { status: "PUBLISHED" } }),
        tx.applicationProcess.updateMany({ where: { archivedAt: null }, data: { status: "PUBLISHED" } }),
      ]);
    }
  }, { maxWait: 30_000, timeout: 900_000, isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  return { created: plan.create.length, preserved: plan.preserve.length, published: publish ? plan.create.length : 0 };
}

export async function main() {
  const file = resolve(process.cwd(), option("--file") ?? "prisma/data/applications/zyron-applications-v1.json");
  const dataset = parseApplicationsDataset(JSON.parse(await readFile(file, "utf8")));
  const drafts = buildApplicationsContentDrafts(dataset);
  if (!hasFlag("--write")) {
    console.log(JSON.stringify({ mode: "dry-run", documents: drafts.length, creates: drafts.length, preservesManualEdits: true, publishes: false }, null, 2));
    return;
  }
  config({ path: option("--env") ?? ".env.local", override: false, quiet: true });
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required for write mode.");
  if (option("--confirm-write") !== "SEED_APPLICATIONS_CONTENT" || process.env.APPLICATIONS_CONTENT_ALLOW_WRITE !== "true") throw new Error("Write mode requires --confirm-write=SEED_APPLICATIONS_CONTENT and APPLICATIONS_CONTENT_ALLOW_WRITE=true.");
  if (productionLike(databaseUrl) && (!hasFlag("--authorize-production") || process.env.ZYRON_PRODUCTION_CHANGE_AUTHORIZED !== "true")) throw new Error("Production content writes require explicit production authorization.");
  const publish = hasFlag("--publish");
  if (publish && process.env.APPLICATIONS_CONTENT_ALLOW_PUBLISH !== "true") throw new Error("Publishing requires APPLICATIONS_CONTENT_ALLOW_PUBLISH=true.");
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
  try { console.log(JSON.stringify(await seed(database, drafts, publish), null, 2)); }
  finally { await database.$disconnect(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
