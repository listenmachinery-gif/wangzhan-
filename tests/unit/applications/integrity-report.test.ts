import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { parseApplicationsDataset } from "@/lib/applications/dataset-schema";
import { reconcileApplicationsDataset } from "@/lib/applications/integrity-report";

const dataset = parseApplicationsDataset(JSON.parse(readFileSync(
  resolve(process.cwd(), "prisma/data/applications/zyron-applications-v1.json"),
  "utf8",
)));

describe("Applications integrity report", () => {
  it("reconciles every supplied industry and all source relationships", () => {
    const report = reconcileApplicationsDataset(dataset);

    expect(report.totals).toEqual({
      industries: 22,
      sourceProducts: 392,
      canonicalProducts: 389,
      processes: 14,
      processSteps: 1493,
      equipmentCandidates: 5231,
    });
    expect(report.industries.map((row) => [row.id, row.products, row.steps, row.equipmentCandidates])).toEqual([
      ["IND-01", 18, 86, 295], ["IND-02", 25, 85, 312], ["IND-03", 21, 73, 250],
      ["IND-04", 18, 80, 285], ["IND-05", 18, 75, 262], ["IND-06", 18, 69, 243],
      ["IND-07", 22, 80, 265], ["IND-08", 15, 54, 187], ["IND-09", 15, 59, 207],
      ["IND-10", 10, 34, 116], ["IND-11", 18, 62, 211], ["IND-12", 16, 59, 199],
      ["IND-13", 20, 78, 283], ["IND-14", 20, 80, 283], ["IND-15", 18, 68, 234],
      ["IND-16", 18, 72, 264], ["IND-17", 18, 65, 219], ["IND-18", 14, 54, 185],
      ["IND-19", 18, 69, 241], ["IND-20", 16, 56, 208], ["IND-21", 18, 73, 259],
      ["IND-22", 18, 62, 223],
    ]);
    expect(report.processCodes).toEqual(["S", "L", "P", "B", "F", "R", "H", "D", "C", "W", "X", "RF", "ST", "VG"]);
    expect(report.orphans).toEqual([]);
    expect(report.valid).toBe(true);
  });

  it("proves every source product appears exactly once in an industry reconciliation row", () => {
    const report = reconcileApplicationsDataset(dataset);
    expect(report.industries.reduce((sum, row) => sum + row.products, 0)).toBe(392);
    expect(report.industries.reduce((sum, row) => sum + row.steps, 0)).toBe(1493);
    expect(report.industries.reduce((sum, row) => sum + row.equipmentCandidates, 0)).toBe(5231);
  });
});
