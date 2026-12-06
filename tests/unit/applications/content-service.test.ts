import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Principal } from "@/lib/auth/permissions";
import type { ApplicationContentDocument } from "@/lib/applications/content-schema";
import {
  ApplicationsConflictError,
  ApplicationsContentService,
  ApplicationsPermissionError,
  ApplicationsValidationError,
} from "@/lib/services/applications-content-service";

type DocumentRecord = {
  id: string;
  key: string;
  entityType: "HUB";
  entityId: string;
  locale: string;
  pathname: string;
  draftContent: ApplicationContentDocument;
  publishedContent: ApplicationContentDocument | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  version: number;
  publishedVersion: number | null;
  publishedAt: Date | null;
  scheduledAt: Date | null;
  coverMediaId: string | null;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

function content(overrides: Partial<ApplicationContentDocument> = {}): ApplicationContentDocument {
  return {
    schemaVersion: 1,
    template: "APPLICATIONS_HUB",
    locale: "en",
    eyebrow: "APPLICATIONS & SOLUTIONS",
    title: "Sheet Metal Manufacturing Applications & Solutions",
    subtitle: "Engineered for What You Build.",
    intro: "Explore finished products, manufacturing processes and production solution pathways across the complete application knowledge system.",
    hero: {
      mediaAssetId: "hero-media",
      src: "/products/applications/hero.webp",
      mobileSrc: null,
      alt: "Sheet metal manufacturing application equipment",
      caption: "",
      focalPoint: { x: 50, y: 50 },
      fit: "cover",
    },
    sections: [{
      id: "overview",
      type: "INTRO",
      eyebrow: "",
      title: "Application knowledge system",
      description: "A structured route from the finished part to its manufacturing process.",
      visible: true,
      order: 0,
      layoutVariant: "STANDARD",
      theme: "LIGHT",
      items: [],
    }],
    faqs: [{
      id: "faq-1",
      question: "How is a manufacturing route selected?",
      answer: "Start with the finished part, material, geometry and production requirements before equipment selection.",
      enabled: true,
      order: 0,
    }],
    cta: {
      title: "Discuss your manufacturing application",
      description: "Share the finished part and production requirements with the engineering team.",
      primary: { label: "Talk to an Engineer", href: "/contact" },
      secondary: null,
    },
    seo: {
      title: "Sheet Metal Manufacturing Applications & Solutions",
      description: "Explore finished products, manufacturing processes and production solution pathways across the ZYRON applications knowledge system.",
      canonical: "/applications",
      openGraphTitle: "Sheet Metal Manufacturing Applications & Solutions",
      openGraphDescription: "Explore finished products, manufacturing processes and production solution pathways across the ZYRON applications knowledge system.",
      openGraphMediaId: "og-media",
      robotsIndex: true,
      primaryKeyword: "sheet metal manufacturing applications",
    },
    provenance: {
      sourceVersion: "1.0.0",
      sourceIndustryIds: [],
      sourceMembershipIds: [],
      processCodes: [],
      engineeringReviewRequired: true,
    },
    ...overrides,
  };
}

function fakeDatabase() {
  const now = new Date("2026-12-06T12:00:00.000Z");
  const documents = new Map<string, DocumentRecord>();
  const versions: Array<Record<string, unknown>> = [];
  const references: Array<Record<string, unknown>> = [];
  const audits: Array<Record<string, unknown>> = [];
  const assets = new Map([
    ["hero-media", { id: "hero-media", lifecycleStatus: "ACTIVE", mimeType: "image/webp" }],
    ["og-media", { id: "og-media", lifecycleStatus: "ACTIVE", mimeType: "image/jpeg" }],
  ]);
  const candidates = new Map<string, Record<string, unknown>>();
  const products = new Set(["catalog-product"]);
  const models = new Map([["catalog-model", { id: "catalog-model", productId: "catalog-product", active: true }]]);

  const database = {
    documents,
    versions,
    references,
    audits,
    assets,
    candidates,
    applicationContentDocument: {
      findUnique: vi.fn(async ({ where }: { where: { id?: string; key?: string } }) => {
        if (where.id) return documents.get(where.id) ?? null;
        return [...documents.values()].find((entry) => entry.key === where.key) ?? null;
      }),
      findUniqueOrThrow: vi.fn(async ({ where }: { where: { id: string } }) => {
        const record = documents.get(where.id);
        if (!record) throw new Error("missing");
        return record;
      }),
      create: vi.fn(async ({ data }: { data: Omit<DocumentRecord, "id" | "createdAt" | "updatedAt" | "status" | "version" | "publishedVersion" | "publishedAt" | "scheduledAt" | "archivedAt" | "publishedContent"> }) => {
        const record: DocumentRecord = {
          ...data,
          id: `document-${documents.size + 1}`,
          status: "DRAFT",
          version: 1,
          publishedVersion: null,
          publishedAt: null,
          scheduledAt: null,
          archivedAt: null,
          publishedContent: null,
          createdAt: now,
          updatedAt: now,
        };
        documents.set(record.id, record);
        return record;
      }),
      updateMany: vi.fn(async ({ where, data }: { where: { id: string; version: number }; data: Record<string, unknown> }) => {
        const current = documents.get(where.id);
        if (!current || current.version !== where.version) return { count: 0 };
        const increment = (data.version as { increment?: number } | undefined)?.increment ?? 0;
        Object.assign(current, data, { version: current.version + increment, updatedAt: now });
        documents.set(current.id, current);
        return { count: 1 };
      }),
      findMany: vi.fn(async () => [...documents.values()]),
      count: vi.fn(async () => documents.size),
    },
    applicationContentVersion: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const record = { id: `version-${versions.length + 1}`, ...data };
        versions.push(record);
        return record;
      }),
      findUnique: vi.fn(async ({ where }: { where: { documentId_version: { documentId: string; version: number } } }) => versions.find((entry) => entry.documentId === where.documentId_version.documentId && entry.version === where.documentId_version.version) ?? null),
      findMany: vi.fn(async ({ where }: { where: { documentId: string } }) => versions.filter((entry) => entry.documentId === where.documentId)),
    },
    mediaAsset: {
      findMany: vi.fn(async ({ where }: { where: { id: { in: string[] } } }) => where.id.in.flatMap((id) => assets.has(id) ? [assets.get(id)] : [])),
    },
    mediaReference: {
      deleteMany: vi.fn(async ({ where }: { where: { entityType: string; entityId: string } }) => {
        for (let index = references.length - 1; index >= 0; index -= 1) {
          if (references[index].entityType === where.entityType && references[index].entityId === where.entityId) references.splice(index, 1);
        }
        return { count: 0 };
      }),
      createMany: vi.fn(async ({ data }: { data: Array<Record<string, unknown>> }) => {
        references.push(...data);
        return { count: data.length };
      }),
    },
    auditLog: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        audits.push(data);
        return data;
      }),
    },
    applicationEquipmentCandidate: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => candidates.get(where.id) ?? null),
      updateMany: vi.fn(async ({ where, data }: { where: { id: string; updatedAt: Date }; data: Record<string, unknown> }) => {
        const current = candidates.get(where.id);
        if (!current || (current.updatedAt as Date).getTime() !== where.updatedAt.getTime()) return { count: 0 };
        Object.assign(current, data, { updatedAt: now });
        return { count: 1 };
      }),
      findMany: vi.fn(async () => [...candidates.values()]),
      count: vi.fn(async () => candidates.size),
    },
    product: { findUnique: vi.fn(async ({ where }: { where: { id: string } }) => products.has(where.id) ? { id: where.id, status: "PUBLISHED", publishedAt: now } : null) },
    productModel: { findUnique: vi.fn(async ({ where }: { where: { id: string } }) => models.get(where.id) ?? null) },
    $transaction: vi.fn(async (callback: (transaction: unknown) => unknown) => callback(database)),
  };
  return database;
}

const editor: Principal = { id: "editor", email: "editor@zyron.test", name: "Editor", roles: ["CONTENT_EDITOR"] };
const sales: Principal = { id: "sales", email: "sales@zyron.test", name: "Sales", roles: ["SALES"] };

describe("ApplicationsContentService", () => {
  let database: ReturnType<typeof fakeDatabase>;
  let revalidated: string[];
  let service: ApplicationsContentService;

  beforeEach(() => {
    database = fakeDatabase();
    revalidated = [];
    service = new ApplicationsContentService(database as never, (path) => { revalidated.push(path); });
  });

  it("enforces permissions and creates an editable, versioned draft", async () => {
    await expect(service.list(sales)).rejects.toBeInstanceOf(ApplicationsPermissionError);
    await expect(service.create(sales, {
      key: "hub:hub:en", entityType: "HUB", entityId: "hub", locale: "en", pathname: "/applications", content: content(),
    })).rejects.toBeInstanceOf(ApplicationsPermissionError);

    const created = await service.create(editor, {
      key: "hub:hub:en", entityType: "HUB", entityId: "hub", locale: "en", pathname: "/applications", content: content(),
    });

    expect(created).toMatchObject({ status: "DRAFT", version: 1, coverMediaId: "hero-media" });
    expect(database.versions).toEqual([expect.objectContaining({ action: "CREATE", version: 1, createdById: editor.id })]);
    expect(database.references).toHaveLength(2);
    expect(database.audits).toEqual([expect.objectContaining({ action: "applications.create", actorId: editor.id })]);
  });

  it("saves drafts with optimistic concurrency and preserves the published snapshot", async () => {
    const created = await service.create(editor, {
      key: "hub:hub:en", entityType: "HUB", entityId: "hub", locale: "en", pathname: "/applications", content: content(),
    });
    const revised = content({ title: "Revised Sheet Metal Manufacturing Applications" });
    const saved = await service.saveDraft(editor, created.id, { version: 1, pathname: "/applications", content: revised });

    expect(saved).toMatchObject({ version: 2, status: "DRAFT", draftContent: revised, publishedContent: null });
    expect(database.versions.at(-1)).toEqual(expect.objectContaining({ action: "SAVE", version: 2 }));
    await expect(service.saveDraft(editor, created.id, { version: 1, content: revised })).rejects.toBeInstanceOf(ApplicationsConflictError);
  });

  it("validates media before publishing, records publication, and revalidates public paths", async () => {
    const created = await service.create(editor, {
      key: "hub:hub:en", entityType: "HUB", entityId: "hub", locale: "en", pathname: "/applications", content: content(),
    });
    database.assets.set("hero-media", { id: "hero-media", lifecycleStatus: "TOMBSTONED", mimeType: "image/webp" });
    await expect(service.publish(editor, created.id, { version: 1 })).rejects.toBeInstanceOf(ApplicationsValidationError);
    database.assets.set("hero-media", { id: "hero-media", lifecycleStatus: "ACTIVE", mimeType: "image/webp" });

    const published = await service.publish(editor, created.id, { version: 1 });
    expect(published).toMatchObject({ status: "PUBLISHED", version: 2, publishedVersion: 2, publishedAt: expect.any(Date) });
    expect(published.publishedContent).toEqual(content());
    expect(database.versions.at(-1)).toEqual(expect.objectContaining({ action: "PUBLISH", version: 2 }));
    expect(database.audits.at(-1)).toEqual(expect.objectContaining({ action: "applications.publish" }));
    expect(revalidated).toEqual(["/applications", "/applications/industries", "/applications/processes", "/sitemap.xml"]);
  });

  it("unpublishes safely and rolls a historical snapshot into a new draft", async () => {
    const created = await service.create(editor, {
      key: "hub:hub:en", entityType: "HUB", entityId: "hub", locale: "en", pathname: "/applications", content: content(),
    });
    const published = await service.publish(editor, created.id, { version: 1 });
    const unpublished = await service.unpublish(editor, created.id, { version: published.version });
    expect(unpublished).toMatchObject({ status: "DRAFT", version: 3, publishedAt: null });

    const rolledBack = await service.rollback(editor, created.id, { version: 3, targetVersion: 1 });
    expect(rolledBack).toMatchObject({ status: "DRAFT", version: 4, draftContent: content() });
    expect(database.versions.at(-1)).toEqual(expect.objectContaining({ action: "ROLLBACK", version: 4 }));
  });

  it("does not verify candidate equipment unless it links to a real catalogue product or model", async () => {
    const updatedAt = new Date("2026-12-06T10:00:00.000Z");
    database.candidates.set("candidate", {
      id: "candidate",
      verificationStatus: "DRAFT",
      catalogProductId: null,
      catalogModelId: null,
      updatedAt,
    });

    await expect(service.updateEquipment(editor, "candidate", {
      updatedAt: updatedAt.toISOString(), verificationStatus: "VERIFIED", catalogProductId: null, catalogModelId: null, notes: "",
    })).rejects.toBeInstanceOf(ApplicationsValidationError);

    const verified = await service.updateEquipment(editor, "candidate", {
      updatedAt: updatedAt.toISOString(), verificationStatus: "VERIFIED", catalogProductId: "catalog-product", catalogModelId: "catalog-model", notes: "Verified against catalogue.",
    });
    expect(verified).toMatchObject({ verificationStatus: "VERIFIED", catalogProductId: "catalog-product", catalogModelId: "catalog-model" });
    expect(database.audits.at(-1)).toEqual(expect.objectContaining({ action: "applications.equipment.verify" }));
  });
});
