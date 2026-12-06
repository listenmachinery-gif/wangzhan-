import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { buildApplicationsContentDrafts } from "@/lib/applications/content-defaults";
import { parseApplicationsDataset } from "@/lib/applications/dataset-schema";
import { buildApplicationsContentSeedPlan } from "@/scripts/seed-applications-content";
import { verifyApplicationsStage3 } from "@/scripts/verify-applications-stage3";

const dataset = parseApplicationsDataset(JSON.parse(readFileSync(resolve(process.cwd(), "prisma/data/applications/zyron-applications-v1.json"), "utf8")));
const drafts = buildApplicationsContentDrafts(dataset);

describe("Applications Stage 3 verification", () => {
  it("defaults to dry-run and preserves every existing human-edited document", () => {
    const edited = structuredClone(drafts[0]);
    edited.content.title = "Human edited title";
    const plan = buildApplicationsContentSeedPlan(drafts, [{ key: edited.key, pathname: edited.pathname, draftContent: edited.content }]);
    expect(plan.write).toBe(false);
    expect(plan.create).toHaveLength(428);
    expect(plan.preserve).toHaveLength(1);
    expect(plan.preserve[0].draftContent).toMatchObject({ title: "Human edited title" });
    expect(plan.update).toHaveLength(0);
  });

  it("verifies exact source and document inventory without review images or unverified catalog claims", () => {
    const report = verifyApplicationsStage3({ dataset, drafts });
    expect(report.valid).toBe(true);
    expect(report.counts).toMatchObject({ industries: 22, memberships: 392, canonicalProducts: 389, processes: 14, processSteps: 1493, equipmentCandidates: 5231, documents: 429 });
    expect(report.requiredPathnames).toEqual(expect.arrayContaining(["/applications", "/applications/industries", "/applications/processes"]));
    expect(report.issues).toEqual([]);
    expect(JSON.stringify(drafts)).not.toMatch(/applications-stage1|design-reviews|\.codex\/visualizations/i);
  });
});
