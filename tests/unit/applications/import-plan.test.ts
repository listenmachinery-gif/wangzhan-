import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { parseApplicationsDataset } from "@/lib/applications/dataset-schema";
import { buildApplicationsImportPlan } from "@/lib/applications/import-plan";

const sourcePath = resolve(process.cwd(), "prisma/data/applications/zyron-applications-v1.json");
const source = () => JSON.parse(readFileSync(sourcePath, "utf8")) as Record<string, unknown>;

describe("Applications dataset import plan", () => {
  it("reconciles the complete supplied source without orphaned records", () => {
    const plan = buildApplicationsImportPlan(parseApplicationsDataset(source()));

    expect(plan.report.counts).toEqual({
      industries: 22,
      sourceProducts: 392,
      canonicalProducts: 389,
      processes: 14,
      processSteps: 1493,
      equipmentCandidates: 5231,
    });
    expect(plan.report.orphans).toEqual([]);
    expect(plan.processes.map((process) => process.code)).toEqual([
      "S", "L", "P", "B", "F", "R", "H", "D", "C", "W", "X", "RF", "ST", "VG",
    ]);
  });

  it("canonicalizes repeated labels without deleting any source membership", () => {
    const plan = buildApplicationsImportPlan(parseApplicationsDataset(source()));
    const repeated = ["Access Panel", "Roof Panel", "Fender"].map((name) => {
      const product = plan.canonicalProducts.find((entry) => entry.nameEn === name);
      return {
        name,
        memberships: plan.memberships.filter((entry) => entry.productId === product?.id).map((entry) => entry.sourceProductId),
      };
    });

    expect(repeated).toEqual([
      { name: "Access Panel", memberships: ["APP-03-020", "APP-10-006"] },
      { name: "Roof Panel", memberships: ["APP-07-003", "APP-08-002"] },
      { name: "Fender", memberships: ["APP-07-004", "APP-11-006"] },
    ]);
    expect(new Set(plan.memberships.map((entry) => entry.sourceProductId)).size).toBe(392);
  });

  it("rejects duplicate stable IDs before building a write plan", () => {
    const malformed = source();
    const industries = malformed.industries as Array<Record<string, unknown>>;
    industries.push({ ...industries[0] });

    expect(() => buildApplicationsImportPlan(parseApplicationsDataset(malformed))).toThrow(/duplicate industry_id IND-01/i);
  });

  it("rejects unknown industry, product, process, and step references", () => {
    const cases: Array<[string, (value: Record<string, unknown>) => void, RegExp]> = [
      ["product industry", (value) => { (value.products as Array<Record<string, unknown>>)[0].industry_id = "IND-99"; }, /unknown industry IND-99/i],
      ["step product", (value) => { (value.product_process_steps as Array<Record<string, unknown>>)[0].product_id = "APP-99-999"; }, /unknown product APP-99-999/i],
      ["step process", (value) => { (value.product_process_steps as Array<Record<string, unknown>>)[0].process_code = "ZZ"; }, /unknown process ZZ/i],
      ["candidate step", (value) => { (value.process_equipment_candidates as Array<Record<string, unknown>>)[0].step_id = "UNKNOWN-STEP"; }, /unknown step UNKNOWN-STEP/i],
    ];

    for (const [, mutate, expected] of cases) {
      const malformed = source();
      mutate(malformed);
      expect(() => buildApplicationsImportPlan(parseApplicationsDataset(malformed))).toThrow(expected);
    }
  });
});
