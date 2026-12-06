import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

import { buildApplicationsContentDrafts } from "@/lib/applications/content-defaults";
import type { ApplicationContentDraft } from "@/lib/applications/content-schema";
import type { ApplicationsDataset } from "@/lib/applications/dataset-schema";
import { parseApplicationsDataset } from "@/lib/applications/dataset-schema";
import { buildApplicationsImportPlan } from "@/lib/applications/import-plan";

export function verifyApplicationsStage3({ dataset, drafts }: { dataset: ApplicationsDataset; drafts: ApplicationContentDraft[] }) {
  const plan = buildApplicationsImportPlan(dataset);
  const counts = { industries: plan.industries.length, memberships: plan.memberships.length, canonicalProducts: plan.canonicalProducts.length, processes: plan.processes.length, processSteps: plan.processSteps.length, equipmentCandidates: plan.equipmentCandidates.length, documents: drafts.length };
  const issues: string[] = [];
  const expected = { industries: 22, memberships: 392, canonicalProducts: 389, processes: 14, processSteps: 1493, equipmentCandidates: 5231, documents: 429 };
  for (const [key, value] of Object.entries(expected)) if (counts[key as keyof typeof counts] !== value) issues.push(`${key}: expected ${value}, received ${counts[key as keyof typeof counts]}`);
  const pathnames = drafts.map((draft) => draft.pathname);
  if (new Set(pathnames).size !== drafts.length) issues.push("Document pathnames are not unique.");
  const requiredPathnames = ["/applications", "/applications/industries", "/applications/processes"];
  requiredPathnames.forEach((pathname) => { if (!pathnames.includes(pathname)) issues.push(`Missing required pathname: ${pathname}`); });
  const serialized = JSON.stringify(drafts);
  if (/applications-stage1|design-reviews|\.codex\/visualizations/i.test(serialized)) issues.push("Review-only imagery leaked into live content.");
  if (drafts.some((draft) => draft.content.hero.src.startsWith("http") || !draft.content.hero.src.startsWith("/"))) issues.push("All hero assets must use internal paths.");
  if (plan.equipmentCandidates.some((candidate) => "verificationStatus" in candidate && candidate.verificationStatus === "VERIFIED")) issues.push("Imported candidates must not be pre-verified as ZYRON products.");
  return { valid: issues.length === 0, counts, requiredPathnames, issues };
}

export async function main() {
  const fileArg = process.argv.find((value) => value.startsWith("--file="))?.slice(7);
  const file = resolve(process.cwd(), fileArg ?? "prisma/data/applications/zyron-applications-v1.json");
  const dataset = parseApplicationsDataset(JSON.parse(await readFile(file, "utf8")));
  const report = verifyApplicationsStage3({ dataset, drafts: buildApplicationsContentDrafts(dataset) });
  console.log(JSON.stringify(report, null, 2));
  if (!report.valid) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
