import { describe, expect, it } from "vitest";

import { matchMachineModels } from "@/lib/machine-finder/matching";
import type { MachineFinderModel } from "@/lib/machine-finder/types";

const models: MachineFinderModel[] = [
  {
    id: "model-3x2000",
    productId: "electric-shear",
    productSlug: "electric-shearing-machine",
    productName: "Electric Shearing Machine",
    name: "Q11G-3 × 2000",
    sku: "Q11G-3X2000",
    priority: 10,
    active: true,
    envelopes: [{
      id: "env-3",
      status: "VERIFIED",
      context: { material: "mild-steel", configuration: "standard" },
      criteria: [
        { fieldKey: "thickness", operator: "MAX", value: 3, unit: "mm" },
        { fieldKey: "width", operator: "MIN", value: 2000, unit: "mm" },
        { fieldKey: "drive", operator: "EQUALS", value: "electric", unit: "" },
      ],
    }],
  },
  {
    id: "model-4x2000",
    productId: "electric-shear",
    productSlug: "electric-shearing-machine",
    productName: "Electric Shearing Machine",
    name: "Q11G-4 × 2000",
    sku: "Q11G-4X2000",
    priority: 20,
    active: true,
    envelopes: [{
      id: "env-4",
      status: "VERIFIED",
      context: { material: "mild-steel", configuration: "standard" },
      criteria: [
        { fieldKey: "thickness", operator: "MAX", value: 4, unit: "mm" },
        { fieldKey: "width", operator: "MIN", value: 2000, unit: "mm" },
        { fieldKey: "drive", operator: "EQUALS", value: "electric", unit: "" },
      ],
    }],
  },
];

describe("matchMachineModels", () => {
  it("requires every requested field before matching", () => {
    expect(matchMachineModels(models, {
      values: { thickness: 3 },
      units: { thickness: "mm" },
      requiredFieldKeys: ["thickness", "width", "drive"],
      context: { material: "mild-steel", configuration: "standard" },
    }).status).toBe("INCOMPLETE");
  });

  it("returns exactly one verified model using least slack before configured priority", () => {
    const result = matchMachineModels(models, {
      values: { thickness: 3, width: 2000, drive: "electric" },
      units: { thickness: "mm", width: "mm", drive: "" },
      requiredFieldKeys: ["thickness", "width", "drive"],
      context: { material: "mild-steel", configuration: "standard" },
    });

    expect(result.status).toBe("MATCH");
    expect(result.model?.id).toBe("model-3x2000");
    expect(result.candidateCount).toBe(2);
  });

  it("does not combine criteria from different capability envelopes", () => {
    const splitEnvelope: MachineFinderModel = {
      ...models[0],
      id: "split",
      envelopes: [
        { id: "thin", status: "VERIFIED", context: { material: "mild-steel" }, criteria: [{ fieldKey: "thickness", operator: "MAX", value: 4, unit: "mm" }] },
        { id: "wide", status: "VERIFIED", context: { material: "mild-steel" }, criteria: [{ fieldKey: "width", operator: "MIN", value: 2500, unit: "mm" }] },
      ],
    };
    const result = matchMachineModels([splitEnvelope], {
      values: { thickness: 3, width: 2000 },
      units: { thickness: "mm", width: "mm" },
      requiredFieldKeys: ["thickness", "width"],
      context: { material: "mild-steel" },
    });

    expect(result.status).toBe("REVIEW_REQUIRED");
  });

  it("rejects unit mismatches and draft or inactive records", () => {
    const result = matchMachineModels([
      { ...models[0], active: false },
      { ...models[1], envelopes: models[1].envelopes.map((envelope) => ({ ...envelope, status: "DRAFT" as const })) },
    ], {
      values: { thickness: 3, width: 2000, drive: "electric" },
      units: { thickness: "inch", width: "mm", drive: "" },
      requiredFieldKeys: ["thickness", "width", "drive"],
      context: { material: "mild-steel", configuration: "standard" },
    });

    expect(result.status).toBe("REVIEW_REQUIRED");
    expect(result.model).toBeNull();
  });
});
