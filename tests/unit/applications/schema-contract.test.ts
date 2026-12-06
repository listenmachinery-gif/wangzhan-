import { Prisma } from "@prisma/client";
import { describe, expect, expectTypeOf, it } from "vitest";

const model = (name: string) => Prisma.dmmf.datamodel.models.find((entry) => entry.name === name);

describe("Applications Prisma schema contract", () => {
  it("exposes the complete Applications data foundation", () => {
    expect(Prisma.dmmf.datamodel.models.map((entry) => entry.name)).toEqual(expect.arrayContaining([
      "ApplicationIndustry",
      "ApplicationProduct",
      "ApplicationIndustryProduct",
      "ApplicationProcess",
      "ApplicationProcessStep",
      "ApplicationEquipmentCandidate",
      "ApplicationSolution",
      "ApplicationSolutionStation",
      "ApplicationImportBatch",
      "ApplicationImportChange",
    ]));
  });

  it("keeps candidate equipment links nullable until catalog verification", () => {
    const candidate = model("ApplicationEquipmentCandidate");
    expect(candidate).toBeDefined();
    expect(candidate?.fields.find((field) => field.name === "verificationStatus")?.type).toBe("MachineFinderRecordStatus");
    expectTypeOf<Prisma.ApplicationEquipmentCandidateUncheckedCreateInput>()
      .toMatchTypeOf<{ catalogProductId?: string | null; catalogModelId?: string | null }>();
  });

  it("stores imported source snapshots separately from editable content", () => {
    const industry = model("ApplicationIndustry");
    expect(industry?.fields.map((field) => field.name)).toEqual(expect.arrayContaining([
      "sourceData",
      "sourceHash",
      "nameEn",
      "nameZh",
      "summary",
      "overview",
      "reviewStatus",
      "archivedAt",
    ]));

    const bySourceProduct: Prisma.ApplicationIndustryProductWhereUniqueInput = { sourceProductId: "APP-01-001" };
    expect(bySourceProduct).toEqual({ sourceProductId: "APP-01-001" });
  });
});
