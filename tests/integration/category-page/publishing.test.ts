import { afterAll, beforeEach, describe, expect, it } from "vitest";

import type { Principal } from "@/lib/auth/permissions";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory } from "@/lib/category-page/types";
import { db } from "@/lib/db/client";
import { resetTestDatabase } from "@/lib/db/test-database";
import type { PageDocument } from "@/lib/page-builder/schema";
import {
  PagePermissionError,
  PageService,
  PageValidationError,
} from "@/lib/services/page-service";

const shearingCategory: CategoryPageCategory = {
  id: "category-shearing",
  slug: "shearing-machines",
  name: "Shearing Machines",
  summary: "Straight cutting solutions for sheet metal production.",
  description: null,
  heroImage: "/_optimized/images/products/shearing-machine.webp",
  capability: "SHEARING",
};

const bendingCategory: CategoryPageCategory = {
  ...shearingCategory,
  id: "category-bending",
  slug: "bending-machines",
  name: "Bending Machines",
  heroImage: "/images/products/bending-machine.webp",
  capability: "BENDING",
};

function replaceOverviewTitle(document: PageDocument, title: string): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => node.type === "CATEGORY_OVERVIEW"
      ? { ...node, content: { ...(node.content as Record<string, unknown>), title } }
      : node),
  };
}

function replaceHeroImage(document: PageDocument, image: string): PageDocument {
  return {
    ...document,
    nodes: document.nodes.map((node) => node.type === "CATEGORY_HERO"
      ? { ...node, content: { ...(node.content as Record<string, unknown>), image } }
      : node),
  };
}

describe("category page publishing", () => {
  let editor: Principal;
  let sales: Principal;
  let service: PageService;
  let revalidated: string[];

  beforeEach(async () => {
    await resetTestDatabase();
    const [editorUser, salesUser] = await Promise.all([
      db.user.create({ data: { email: "category-editor@zyron.test", name: "Category Editor", passwordHash: "test" } }),
      db.user.create({ data: { email: "category-sales@zyron.test", name: "Category Sales", passwordHash: "test" } }),
    ]);
    editor = { id: editorUser.id, email: editorUser.email, name: editorUser.name, roles: ["CONTENT_EDITOR"] };
    sales = { id: salesUser.id, email: salesUser.email, name: salesUser.name, roles: ["SALES"] };
    revalidated = [];
    service = new PageService(db, (path) => { revalidated.push(path); });
  });

  afterAll(() => db.$disconnect());

  it("keeps category drafts private and isolated through publish and rollback", async () => {
    const [initialHero, editedHero] = await Promise.all([
      db.mediaAsset.create({ data: {
        objectKey: "categories/shearing-initial.webp", originalName: "shearing-initial.webp", mimeType: "image/webp",
        byteSize: 100, checksum: "shearing-initial", usage: "PRODUCT_IMAGE", uploadedById: editor.id,
      } }),
      db.mediaAsset.create({ data: {
        objectKey: "categories/shearing-edited.webp", originalName: "shearing-edited.webp", mimeType: "image/webp",
        byteSize: 100, checksum: "shearing-edited", usage: "PRODUCT_IMAGE", uploadedById: editor.id,
      } }),
    ]);
    const shearingDocument = replaceHeroImage(
      createDefaultCategoryPageDocument(shearingCategory, []),
      `/api/media/${initialHero.id}`,
    );
    const bendingDocument = createDefaultCategoryPageDocument(bendingCategory, []);

    await expect(service.create(sales, {
      name: "Forbidden Category",
      slug: "series-forbidden",
      pageType: "CATEGORY",
      document: shearingDocument,
    })).rejects.toBeInstanceOf(PagePermissionError);

    const shearingPage = await service.create(editor, {
      name: "Shearing Machines",
      slug: "series-shearing-machines",
      pageType: "CATEGORY",
      document: shearingDocument,
    });
    const bendingPage = await service.create(editor, {
      name: "Bending Machines",
      slug: "series-bending-machines",
      pageType: "CATEGORY",
      document: bendingDocument,
    });
    const publishedShearing = await service.publish(editor, shearingPage.id, { version: shearingPage.version });
    const publishedBending = await service.publish(editor, bendingPage.id, { version: bendingPage.version });
    revalidated.length = 0;

    const editedDocument = replaceHeroImage(
      replaceOverviewTitle(shearingDocument, "Draft-only shearing overview"),
      `/api/media/${editedHero.id}`,
    );
    const savedShearing = await service.saveDraft(editor, shearingPage.id, {
      version: publishedShearing.version,
      document: editedDocument,
    });
    const storedAfterSave = await db.sitePage.findUniqueOrThrow({ where: { id: shearingPage.id } });
    const untouchedBending = await db.sitePage.findUniqueOrThrow({ where: { id: bendingPage.id } });

    expect(JSON.stringify(storedAfterSave.draftContent)).toContain("Draft-only shearing overview");
    expect(JSON.stringify(storedAfterSave.publishedContent)).not.toContain("Draft-only shearing overview");
    expect(untouchedBending.version).toBe(publishedBending.version);
    expect(untouchedBending.draftContent).toEqual(bendingDocument);
    expect(untouchedBending.publishedContent).toEqual(bendingDocument);
    expect(await db.mediaReference.findMany({
      where: { entityType: "SitePage", entityId: shearingPage.id },
      select: { mediaAssetId: true, field: true },
      orderBy: { field: "asc" },
    })).toEqual([
      { mediaAssetId: editedHero.id, field: "draft:nodes.0.content.image" },
      { mediaAssetId: initialHero.id, field: "published:nodes.0.content.image" },
    ]);

    const republishedShearing = await service.publish(editor, shearingPage.id, { version: savedShearing.version });
    expect(revalidated).toEqual(["/products/series/shearing-machines", "/products"]);
    expect(JSON.stringify(republishedShearing.publishedContent)).toContain("Draft-only shearing overview");

    const rolledBack = await service.rollback(editor, shearingPage.id, {
      version: republishedShearing.version,
      targetVersion: 1,
    });
    const storedAfterRollback = await db.sitePage.findUniqueOrThrow({ where: { id: shearingPage.id } });
    const bendingAfterRollback = await db.sitePage.findUniqueOrThrow({ where: { id: bendingPage.id } });

    expect(rolledBack.status).toBe("DRAFT");
    expect(storedAfterRollback.draftContent).toEqual(shearingDocument);
    expect(JSON.stringify(storedAfterRollback.publishedContent)).toContain("Draft-only shearing overview");
    expect(bendingAfterRollback.version).toBe(publishedBending.version);
    expect(bendingAfterRollback.publishedContent).toEqual(bendingDocument);
    expect(await db.mediaReference.findMany({
      where: { entityType: "SitePage", entityId: shearingPage.id },
      select: { mediaAssetId: true, field: true },
      orderBy: { field: "asc" },
    })).toEqual([
      { mediaAssetId: initialHero.id, field: "draft:nodes.0.content.image" },
      { mediaAssetId: editedHero.id, field: "published:nodes.0.content.image" },
    ]);
  });

  it("rejects duplicate anchors and non-category modules in category pages", async () => {
    const document = createDefaultCategoryPageDocument(shearingCategory, []);
    const duplicateAnchor = {
      ...document,
      nodes: document.nodes.map((node, index) => index === 1
        ? {
            ...node,
            content: {
              ...(node.content as Record<string, unknown>),
              anchorId: (document.nodes[0].content as { anchorId: string }).anchorId,
            },
          }
        : node),
    };
    const mixedDocument = {
      ...document,
      nodes: [
        ...document.nodes,
        {
          id: "generic-heading",
          type: "HEADING" as const,
          content: { text: "This module does not belong in a category page.", level: 2 },
        },
      ],
    };

    await expect(service.create(editor, {
      name: "Duplicate Anchor",
      slug: "series-duplicate-anchor",
      pageType: "CATEGORY",
      document: duplicateAnchor,
    })).rejects.toBeInstanceOf(PageValidationError);

    await expect(service.create(editor, {
      name: "Mixed Modules",
      slug: "series-mixed-modules",
      pageType: "CATEGORY",
      document: mixedDocument,
    })).rejects.toBeInstanceOf(PageValidationError);
  });

  it("allows repeatable category modules when every copy has its own id and anchor", async () => {
    const document = createDefaultCategoryPageDocument(shearingCategory, []);
    const overview = document.nodes.find((node) => node.type === "CATEGORY_OVERVIEW");
    expect(overview).toBeDefined();
    const repeatedDocument = {
      ...document,
      nodes: [
        ...document.nodes,
        {
          ...overview!,
          id: "category-overview-secondary",
          content: {
            ...(overview!.content as Record<string, unknown>),
            anchorId: "overview-secondary",
            navigationLabel: "More Overview",
          },
        },
      ],
    };

    await expect(service.create(editor, {
      name: "Repeatable Overview",
      slug: "series-repeatable-overview",
      pageType: "CATEGORY",
      document: repeatedDocument,
    })).resolves.toMatchObject({ pageType: "CATEGORY", status: "DRAFT" });
  });
});
