import { afterAll, beforeEach, describe, expect, it } from "vitest";

import type { Principal } from "@/lib/auth/permissions";
import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import { defaultHomepageDocument } from "@/lib/page-builder/default-homepage";
import {
  PageConflictError,
  PagePermissionError,
  PageService,
  PageValidationError,
} from "@/lib/services/page-service";
import { publicPathsForPageSlug } from "@/lib/services/page-service";
import { DEFAULT_FEATURED_MACHINES_CONTENT, ensureFeaturedMachinesNode } from "@/lib/featured-machines/config";
import { createProductDetailDraft, productDetailDocument } from "@/lib/product-detail/migration";

describe("PageService", () => {
  let editor: Principal;
  let sales: Principal;
  let revalidated: string[];
  let service: PageService;

  beforeEach(async () => {
    await resetTestDatabase();
    const [editorUser, salesUser] = await Promise.all([
      db.user.create({ data: { email: "page-editor@zyron.test", name: "Page Editor", passwordHash: "test" } }),
      db.user.create({ data: { email: "page-sales@zyron.test", name: "Page Sales", passwordHash: "test" } }),
    ]);
    editor = { id: editorUser.id, email: editorUser.email, name: editorUser.name, roles: ["CONTENT_EDITOR"] };
    sales = { id: salesUser.id, email: salesUser.email, name: salesUser.name, roles: ["SALES"] };
    revalidated = [];
    service = new PageService(db, (path) => { revalidated.push(path); });
  });

  it("maps the company CMS slug to the real About ZYRON route", () => {
    expect(publicPathsForPageSlug("company")).toEqual(["/factory"]);
  });

  afterAll(() => db.$disconnect());

  it("enforces page permissions and creates an immutable initial version", async () => {
    await expect(service.list(sales)).rejects.toBeInstanceOf(PagePermissionError);
    await expect(service.create(sales, {
      name: "Forbidden",
      slug: "forbidden",
      pageType: "CUSTOM",
      document: defaultHomepageDocument,
    })).rejects.toBeInstanceOf(PagePermissionError);

    const page = await service.create(editor, {
      name: "Home",
      slug: "home",
      pageType: "HOME",
      document: defaultHomepageDocument,
    });

    expect(page).toMatchObject({ status: "DRAFT", version: 1, publishedContent: null });
    await expect(db.pageVersion.findMany({ where: { pageId: page.id } })).resolves.toEqual([
      expect.objectContaining({ version: 1, action: "CREATE", createdById: editor.id }),
    ]);
  });

  it("keeps drafts private, detects stale writes, publishes, and revalidates only affected paths", async () => {
    const page = await service.create(editor, {
      name: "Home",
      slug: "home",
      pageType: "HOME",
      document: defaultHomepageDocument,
    });
    const draft = {
      ...defaultHomepageDocument,
      nodes: defaultHomepageDocument.nodes.map((node) => node.type === "ADVANTAGES"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), heading: "Published buyer advantages" } }
        : node),
    };

    const saved = await service.saveDraft(editor, page.id, { version: page.version, document: draft });
    expect(saved).toMatchObject({ version: 2, status: "DRAFT", publishedContent: null });
    await expect(service.saveDraft(editor, page.id, { version: page.version, document: draft })).rejects.toBeInstanceOf(PageConflictError);

    const published = await service.publish(editor, page.id, { version: saved.version });
    expect(published).toMatchObject({ version: 3, status: "PUBLISHED", publishedVersion: 3 });
    expect(published.publishedContent).toEqual(draft);
    expect(revalidated).toEqual(["/"]);
    await expect(db.pageVersion.findMany({ where: { pageId: page.id }, orderBy: { version: "asc" } })).resolves.toEqual([
      expect.objectContaining({ version: 1, action: "CREATE", publishedAt: null }),
      expect.objectContaining({ version: 2, action: "SAVE", publishedAt: null }),
      expect.objectContaining({ version: 3, action: "PUBLISH", publishedAt: expect.any(Date) }),
    ]);
  });

  it("keeps Featured Machines drafts private, tracks nested media, and revalidates Products on publish", async () => {
    const initial = ensureFeaturedMachinesNode({ schemaVersion: 1, renderMode: "REPLACE_LEGACY", nodes: [] });
    const page = await service.create(editor, {
      name: "Products",
      slug: "products",
      pageType: "PRODUCT_INDEX",
      document: initial,
    });
    const firstPublication = await service.publish(editor, page.id, { version: page.version });
    revalidated.length = 0;
    const [background, mobile] = await Promise.all([
      db.mediaAsset.create({ data: {
        objectKey: "products/featured-background.webp", originalName: "featured-background.webp", mimeType: "image/webp",
        byteSize: 100, checksum: "featured-background", usage: "EDITORIAL_IMAGE", uploadedById: editor.id,
      } }),
      db.mediaAsset.create({ data: {
        objectKey: "products/featured-mobile.png", originalName: "featured-mobile.png", mimeType: "image/png",
        byteSize: 100, checksum: "featured-mobile", usage: "PRODUCT_IMAGE", uploadedById: editor.id,
      } }),
    ]);
    const featuredDraft = {
      ...DEFAULT_FEATURED_MACHINES_CONTENT,
      title: "Draft-only Featured Machines title",
      backgroundImage: `/api/media/${background.id}`,
      machines: DEFAULT_FEATURED_MACHINES_CONTENT.machines.map((machine, index) => index === 0
        ? { ...machine, mobileImage: `/api/media/${mobile.id}` }
        : machine),
    };
    const draft = {
      ...initial,
      nodes: initial.nodes.map((node) => node.type === "FEATURED_MACHINES" ? { ...node, content: featuredDraft } : node),
    };

    const saved = await service.saveDraft(editor, page.id, { version: firstPublication.version, document: draft });
    const stored = await db.sitePage.findUniqueOrThrow({ where: { id: page.id } });
    expect(JSON.stringify(stored.draftContent)).toContain("Draft-only Featured Machines title");
    expect(JSON.stringify(stored.publishedContent)).not.toContain("Draft-only Featured Machines title");
    await expect(db.mediaReference.findMany({
      where: { entityType: "SitePage", entityId: page.id },
      orderBy: { field: "asc" },
    })).resolves.toEqual(expect.arrayContaining([
      expect.objectContaining({ mediaAssetId: background.id, field: "draft:nodes.0.content.backgroundImage" }),
      expect.objectContaining({ mediaAssetId: mobile.id, field: "draft:nodes.0.content.machines.0.mobileImage" }),
    ]));

    await service.publish(editor, page.id, { version: saved.version });
    expect(revalidated).toEqual(["/products"]);
  });

  it("reconciles durable media ownership on create, save, and rollback", async () => {
    const media = await db.mediaAsset.create({
      data: {
        objectKey: "pages/company/factory.webp",
        originalName: "factory.webp",
        mimeType: "image/webp",
        byteSize: 100,
        checksum: "page-company-factory",
        usage: "EDITORIAL_IMAGE",
        altText: "ZYRON factory",
        uploadedById: editor.id,
      },
    });
    const withMedia = {
      ...defaultHomepageDocument,
      nodes: defaultHomepageDocument.nodes.map((node, index) => index === 0
        ? { ...node, style: { ...node.style, backgroundImage: `/api/media/${media.id}` } }
        : node),
    };

    const page = await service.create(editor, {
      name: "Company",
      slug: "factory",
      pageType: "FACTORY",
      document: withMedia,
    });
    await expect(db.mediaReference.findMany({ where: { entityType: "SitePage", entityId: page.id } })).resolves.toEqual([
      expect.objectContaining({ mediaAssetId: media.id, field: "draft:nodes.0.style.backgroundImage" }),
    ]);

    const withoutMedia = {
      ...withMedia,
      nodes: withMedia.nodes.map((node, index) => index === 0 ? { ...node, style: undefined } : node),
    };
    const saved = await service.saveDraft(editor, page.id, { version: page.version, document: withoutMedia });
    await expect(db.mediaReference.count({ where: { entityType: "SitePage", entityId: page.id } })).resolves.toBe(0);

    await expect(service.saveDraft(editor, page.id, {
      version: saved.version,
      document: {
        ...withoutMedia,
        nodes: withoutMedia.nodes.map((node, index) => index === 0
          ? { ...node, style: { backgroundImage: "/api/media/missing-media" } }
          : node),
      },
    })).rejects.toBeInstanceOf(PageValidationError);
    await expect(db.sitePage.findUniqueOrThrow({ where: { id: page.id } })).resolves.toMatchObject({ version: saved.version });

    await service.rollback(editor, page.id, { version: saved.version, targetVersion: 1 });
    await expect(db.mediaReference.findMany({ where: { entityType: "SitePage", entityId: page.id } })).resolves.toEqual([
      expect.objectContaining({ mediaAssetId: media.id, field: "draft:nodes.0.style.backgroundImage" }),
    ]);
  });

  it("keeps live media protected while a replacement remains only in draft", async () => {
    const [liveMedia, draftMedia] = await Promise.all([
      db.mediaAsset.create({ data: {
        objectKey: "pages/live.webp", originalName: "live.webp", mimeType: "image/webp",
        byteSize: 100, checksum: "page-live-media", usage: "EDITORIAL_IMAGE", uploadedById: editor.id,
      } }),
      db.mediaAsset.create({ data: {
        objectKey: "pages/draft.webp", originalName: "draft.webp", mimeType: "image/webp",
        byteSize: 100, checksum: "page-draft-media", usage: "EDITORIAL_IMAGE", uploadedById: editor.id,
      } }),
    ]);
    const documentWith = (mediaId: string) => ({
      ...defaultHomepageDocument,
      nodes: defaultHomepageDocument.nodes.map((node, index) => index === 0
        ? { ...node, style: { ...node.style, backgroundImage: `/api/media/${mediaId}` } }
        : node),
    });
    const page = await service.create(editor, {
      name: "Protected Media Page", slug: "protected-media", pageType: "CUSTOM", document: documentWith(liveMedia.id),
    });
    const published = await service.publish(editor, page.id, { version: page.version });
    const saved = await service.saveDraft(editor, page.id, { version: published.version, document: documentWith(draftMedia.id) });

    await expect(db.mediaReference.findMany({
      where: { entityType: "SitePage", entityId: page.id },
      orderBy: { field: "asc" },
    })).resolves.toEqual([
      expect.objectContaining({ mediaAssetId: draftMedia.id, field: "draft:nodes.0.style.backgroundImage" }),
      expect.objectContaining({ mediaAssetId: liveMedia.id, field: "published:nodes.0.style.backgroundImage" }),
    ]);

    await service.publish(editor, page.id, { version: saved.version });
    const finalReferences = await db.mediaReference.findMany({ where: { entityType: "SitePage", entityId: page.id } });
    expect(new Set(finalReferences.map(({ mediaAssetId }) => mediaAssetId))).toEqual(new Set([draftMedia.id]));
    expect(finalReferences.map(({ field }) => field).sort()).toEqual([
      "draft:nodes.0.style.backgroundImage",
      "published:nodes.0.style.backgroundImage",
    ]);
  });

  it("rolls historical content into a new draft without changing the live snapshot", async () => {
    const page = await service.create(editor, {
      name: "Home",
      slug: "home",
      pageType: "HOME",
      document: defaultHomepageDocument,
    });
    const changed = {
      ...defaultHomepageDocument,
      nodes: defaultHomepageDocument.nodes.map((node) => node.type === "FACTORY_STATS"
        ? { ...node, content: { ...(node.content as Record<string, unknown>), heading: "Changed factory heading" } }
        : node),
    };
    const saved = await service.saveDraft(editor, page.id, { version: 1, document: changed });
    const published = await service.publish(editor, page.id, { version: saved.version });

    const rolledBack = await service.rollback(editor, page.id, { version: published.version, targetVersion: 1 });

    expect(rolledBack).toMatchObject({ version: 4, status: "DRAFT" });
    expect(rolledBack.draftContent).toEqual(defaultHomepageDocument);
    expect(rolledBack.publishedContent).toEqual(changed);
    await expect(db.pageVersion.findFirstOrThrow({ where: { pageId: page.id, version: 4 } })).resolves.toMatchObject({ action: "ROLLBACK" });
    await expect(db.auditLog.findMany({ where: { entityType: "SitePage", entityId: page.id } })).resolves.toEqual(expect.arrayContaining([
      expect.objectContaining({ action: "page.create" }),
      expect.objectContaining({ action: "page.save" }),
      expect.objectContaining({ action: "page.publish" }),
      expect.objectContaining({ action: "page.rollback" }),
    ]));
  });

  it("returns a committed publication when cache invalidation fails", async () => {
    const page = await service.create(editor, { name: "Home", slug: "home", pageType: "HOME", document: defaultHomepageDocument });
    service = new PageService(db, async () => { throw new Error("cache unavailable"); });

    await expect(service.publish(editor, page.id, { version: page.version })).resolves.toMatchObject({ status: "PUBLISHED", version: 2 });
    await expect(db.sitePage.findUniqueOrThrow({ where: { id: page.id } })).resolves.toMatchObject({ status: "PUBLISHED", version: 2 });
  });

  it("saves incomplete unified product drafts but prevents accidental publication", async () => {
    const content = createProductDetailDraft({
      productId: "machine-1", slug: "machine-1", name: "Machine One", summary: "Verified summary.", description: "Verified overview.", categoryName: "Machines",
      image: "/products/machine-1.png", imageAlt: "Machine One", modules: [],
      legacy: { highlights: ["Rigid frame"], specs: [{ label: "Model", value: "M1" }], applications: ["Fabrication"], options: ["Guard"] },
    });
    const page = await service.create(editor, {
      name: "Machine One",
      slug: "product-machine-1",
      pageType: "PRODUCT",
      document: productDetailDocument(content),
    });

    expect(content.migrationStatus).toBe("needs-review");
    await expect(service.publish(editor, page.id, { version: page.version })).rejects.toThrow("Product detail migration must be reviewed before publication.");
    await expect(db.sitePage.findUniqueOrThrow({ where: { id: page.id } })).resolves.toMatchObject({ status: "DRAFT", publishedContent: null });
  });
});
