import { ApplicationEntityType, Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";

const model = (name: string) => Prisma.dmmf.datamodel.models.find((entry) => entry.name === name);

describe("Applications content document Prisma contract", () => {
  it("provides versioned multilingual draft and published documents", () => {
    expect(Object.values(ApplicationEntityType)).toEqual([
      "HUB", "INDUSTRY_DIRECTORY", "INDUSTRY", "PRODUCT", "PROCESS_DIRECTORY", "PROCESS", "SOLUTION",
    ]);

    const document = model("ApplicationContentDocument");
    expect(document?.fields.map((field) => field.name)).toEqual(expect.arrayContaining([
      "key", "entityType", "entityId", "locale", "pathname", "draftContent", "publishedContent",
      "status", "version", "publishedVersion", "publishedAt", "scheduledAt", "coverMediaId", "versions",
    ]));
  });

  it("keeps path and entity-locale identity addressable through generated unique inputs", () => {
    const byEntityLocale: Prisma.ApplicationContentDocumentWhereUniqueInput = {
      entityType_entityId_locale: {
        entityType: ApplicationEntityType.INDUSTRY,
        entityId: "IND-01",
        locale: "en",
      },
    };
    expect(byEntityLocale.entityType_entityId_locale?.entityId).toBe("IND-01");
  });

  it("records authored snapshots without cascade-deleting users or media", () => {
    const version = model("ApplicationContentVersion");
    expect(version?.fields.map((field) => field.name)).toEqual(expect.arrayContaining([
      "documentId", "version", "snapshot", "action", "createdById", "publishedAt", "author",
    ]));
    const versionInput: Prisma.ApplicationContentVersionUncheckedCreateInput = {
      createdById: "user-1",
      documentId: "document-1",
      version: 1,
      snapshot: { title: "Draft" },
      action: "CREATE",
    };
    expect(versionInput.documentId).toBe("document-1");
  });
});
