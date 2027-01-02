import { createCipheriv, createHash, publicEncrypt, randomBytes, randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@prisma/client";
import { retiredProductPaths, retiredProducts, retiredProductSlugs } from "@/data/retired-products";
import { createS3StorageFromEnvironment } from "@/lib/storage/s3-storage";
import { isRetirementRelease } from "@/lib/deployment/product-retirement-release-gate";

const recoveryKey = `
-----BEGIN PUBLIC KEY-----
MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEA4+Sr8hLW2+vlU/MEeXGw
5jjK9RVutRtP3S/fAghUeioOg3gyiJepJ9uCBTFthLbeBb+N+vbsIotCVjWepoPg
1hXwUkEv5tUxSyV6kBLk1SiH8Tdtwue5rlafRieNimq1r8bU4jv+DWfkVAbhz00O
oWiZqERdZ3XjE8/4EQRx8GdpTiy/B/gCnFgqN9cseAKF9LIqzGCSWLew24JjgBVU
iQ8urnuZ5p0xh6VJDZpz1SRnpeqIWfD3dmcw/lw0ajXu+mFZ01TAqnxO3kmgdz4m
6PWDZ7fOKPaf71moE5QFhsP4P+Hnsf92h7qySpKDN6noto+0H1TP0IVC6KBvjd3Y
xPcz1ocR3+TYOJo4cTKICWRDCrvbxvI9ZvEX3DKxh0W2oez6byhX10Io9UNzaUep
ZC/bUDCwicC81fGCtdtMl+oJM8RfDPs5kTO6Yxh0v1jS1VmRES2imf3k/4dOy0d+
+8EElyLXZDQUR7BEcu0T2OOENzxWi5QqQWRHEHdrWbwFAgMBAAE=
-----END PUBLIC KEY-----
`;
const paths = new Set(retiredProductPaths);
const slugs = new Set(retiredProductSlugs);
const names = new Set<string>([...retiredProducts.map((item) => item.name), "Exchange Table Fiber Laser Cutting Machine", "辘剪压筋机"]);

function isRetiredUrl(value: unknown) {
  if (typeof value !== "string" || !/^(\/|https?:\/\/)/i.test(value)) return false;
  try {
    const url = new URL(value, "https://www.zyroncnc.com");
    return ["www.zyroncnc.com", "zyroncnc.com"].includes(url.hostname)
      && paths.has(url.pathname.replace(/\/$/, ""));
  } catch {
    return false;
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
const linkKeys = ["href", "url", "path", "pathname", "productHref", "productUrl", "ctaHref", "buttonUrl", "hrefOverride"];
const labels = { ctaHref: ["ctaLabel", "ctaText"], buttonUrl: ["buttonText", "buttonLabel"] } as Record<string, string[]>;
const identifierLists = new Set(["productIds", "relatedProductIds", "featuredProductIds", "modelIds", "productSlugs", "relatedProductSlugs"]);

export function sanitizeRetiredReferences(value: unknown, ids: Set<string>): unknown {
  const direct = (item: unknown) => record(item) && (
    ["productSlug", "slug"].some((key) => slugs.has(String(item[key])))
    || ["productId", "modelId", "id"].some((key) => ids.has(String(item[key])))
    || ["href", "url", "path", "pathname", "productHref", "productUrl", "hrefOverride"].some((key) => isRetiredUrl(item[key]))
  );
  function visit(node: unknown, container = ""): unknown {
    if (Array.isArray(node)) {
      // Do not prune blocks (e.g. an entire hero) merely because one of their links is being retired.
      return node.filter((item) => {
        if (typeof item === "string") return !isRetiredUrl(item) && !(identifierLists.has(container) && (ids.has(item) || slugs.has(item)));
        if (!record(item)) return true;
        if (item.type === "link" && record(item.attrs) && isRetiredUrl(item.attrs.href)) return false;
        if (item.type === "newsWidget" && record(item.attrs) && record(item.attrs.widget)) {
          const widget = item.attrs.widget;
          if (widget.kind === "cta" && isRetiredUrl(widget.href)) return false;
          if (widget.kind === "product" && (ids.has(String(widget.productId)) || slugs.has(String(widget.productId)))) return false;
        }
        return !(direct(item) && !["nodes", "blocks", "sections", "images"].includes(container)
          && !(Array.isArray(item.children) && item.children.length));
      })
        .map((item) => visit(item));
    }
    if (!record(node)) return node;
    const next = { ...node };
    const headers = node.headers;
    const rows = node.rows;
    if (Array.isArray(headers) && Array.isArray(rows) && rows.every((row) => Array.isArray(row) && row.length === headers.length)) {
      const keep = headers.map((item, index) => index === 0 || !names.has(String(item)));
      next.headers = headers.filter((_, index) => keep[index]);
      next.rows = rows.map((row) => (row as unknown[]).filter((_, index) => keep[index]));
    }
    for (const key of linkKeys) {
      if (!isRetiredUrl(next[key])) continue;
      if (key === "href" && typeof next.src === "string") delete next[key];
      else next[key] = "";
      for (const label of labels[key] ?? []) if (label in next) next[label] = "";
    }
    return Object.fromEntries(Object.entries(next).map(([key, child]) => [
      key, key === "rows" && Array.isArray(headers) && Array.isArray(child)
        ? child.map((row) => Array.isArray(row) ? row.map((cell) => isRetiredUrl(cell) ? "" : visit(cell)) : visit(row))
        : visit(child, key),
    ]));
  }
  return visit(value);
}

const json = (value: unknown) => value as Prisma.InputJsonValue;
const changed = (left: unknown, right: unknown) => JSON.stringify(left) !== JSON.stringify(right);
const digest = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const countDeleted = (rows: { count: number }, expected: unknown[]) => {
  if (rows.count !== expected.length) throw new Error("Unexpected target delete count; rolled back.");
};

export async function retireProducts(db: PrismaClient, backup: (snapshot: unknown) => Promise<string>) {
  return db.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: { slug: { in: [...slugs] } },
      include: { category: true, sections: true, models: { include: { values: true, capabilityEnvelopes: true } }, machineFinderConfig: { include: { fields: true } } },
    });
    const nameCandidates = await tx.product.findMany({ where: { name: { in: [...names], mode: "insensitive" } }, select: { slug: true } });
    if (nameCandidates.some(({ slug }) => !slugs.has(slug))) throw new Error("Found an unexpected slug with a target name; no records were deleted.");
    for (const product of products) {
      const target = retiredProducts.find((item) => ([item.slug, ...item.legacySlugs] as string[]).includes(product.slug));
      const verifiedName = target && (product.name === target.name
        || (target.slug.startsWith("exchange-table-") && product.name === "Exchange Table Fiber Laser Cutting Machine")
        || (target.slug === "reel-shear-beading-machine" && product.name === "辘剪压筋机"));
      if (!target || !verifiedName || product.category.slug !== target.category) throw new Error(`Target identity mismatch: ${product.slug}`);
    }
    const productIds = products.map(({ id }) => id);
    const modelIds = products.flatMap(({ models }) => models.map(({ id }) => id));
    const whereProduct = { in: productIds };
    const ids = new Set([...productIds, ...modelIds]);
    const pageSlugs = [...slugs].flatMap((slug) => [`product-${slug}`, slug]);
    const pages = await tx.sitePage.findMany();
    const targetPages = pages.filter(({ slug }) => pageSlugs.includes(slug));
    if (targetPages.some(({ pageType }) => pageType !== "PRODUCT")) throw new Error("A target page slug has an unexpected page type.");
    const pageIds = targetPages.map(({ id }) => id);
    const nav = await tx.navigationDocument.findMany();
    const pageVersions = await tx.pageVersion.findMany();
    const navVersions = await tx.navigationVersion.findMany();
    const seo = await tx.seoRecord.findMany({ where: { OR: [{ productId: whereProduct }, { pathname: { in: [...paths] } }] } });
    if (seo.some(({ productId }) => productId && !ids.has(productId))) throw new Error("Target path has SEO attached to an unrelated product.");
    const aliases = await tx.machineSearchAlias.findMany({ where: { OR: [{ targetType: "PRODUCT", targetId: whereProduct }, { targetType: "MODEL", targetId: { in: modelIds } }] } });
    const media = await tx.mediaReference.findMany({ where: { OR: [
      { entityType: "SitePage", entityId: { in: pageIds } }, { entityType: "Product", entityId: whereProduct },
    ] } });
    const banners = (await tx.banner.findMany()).filter(({ buttonUrl }) => isRetiredUrl(buttonUrl));
    const otherSections = await tx.productSection.findMany({ where: { productId: { notIn: productIds } } });
    const sections = otherSections.map((row) => ({ row, content: sanitizeRetiredReferences(row.content, ids) })).filter(({ row, content }) => changed(row.content, content));
    const documents = <T extends { draftContent: unknown; publishedContent: unknown }>(items: T[]) =>
      items.map((row) => ({ row, draft: sanitizeRetiredReferences(row.draftContent, ids), published: sanitizeRetiredReferences(row.publishedContent, ids) }))
        .filter(({ row, draft, published }) => changed(row.draftContent, draft) || changed(row.publishedContent, published));
    const versions = <T extends { snapshot: unknown }>(items: T[]) =>
      items.map((row) => ({ row, snapshot: sanitizeRetiredReferences(row.snapshot, ids) })).filter(({ row, snapshot }) => changed(row.snapshot, snapshot));
    const sharedPages = documents(pages.filter(({ id }) => !pageIds.includes(id)));
    const sharedNav = documents(nav);
    const sharedPageVersions = versions(pageVersions.filter(({ pageId }) => !pageIds.includes(pageId)));
    const sharedNavVersions = versions(navVersions);
    const leadLinks = await tx.lead.findMany({ where: { interestedProductId: whereProduct }, select: { id: true, interestedProductId: true } });
    const eventLinks = await tx.analyticsEvent.findMany({ where: { productId: whereProduct }, select: { id: true, productId: true } });
    const viewLinks = await tx.analyticsPageView.findMany({ where: { productId: whereProduct }, select: { id: true, productId: true } });
    const shipping = await tx.shippingHighlight.findMany({ where: { productId: whereProduct }, select: { id: true, productId: true } });
    const candidates = await tx.applicationEquipmentCandidate.findMany({ where: { OR: [{ catalogProductId: whereProduct }, { catalogModelId: { in: modelIds } }] }, select: { id: true, catalogProductId: true, catalogModelId: true } });
    const protectedProducts = () => tx.product.findMany({ where: { id: { notIn: productIds } }, orderBy: { id: "asc" } });
    const protectedSeo = () => tx.seoRecord.findMany({ where: { id: { notIn: seo.map(({ id }) => id) } }, orderBy: { id: "asc" } });
    const protectedCounts = () => Promise.all([tx.lead.count(), tx.analyticsEvent.count(), tx.analyticsPageView.count(), tx.machineFinderEvent.count(), tx.productCategory.count(), tx.shippingHighlight.count(), tx.applicationEquipmentCandidate.count()]);
    const before = await protectedProducts();
    const protectedBaseline = digest([before, await protectedSeo(), await protectedCounts()]);
    const targetVersions = pageVersions.filter(({ pageId }) => pageIds.includes(pageId));
    const updates = [sharedPages, sharedNav, sharedPageVersions, sharedNavVersions, sections].reduce((total, rows) => total + rows.length, banners.length);
    let backupKey: string | null = null;
    if (products.length || targetPages.length || seo.length || aliases.length || media.length || updates) {
      backupKey = await backup({
        operation: "retire-three-products-v1", createdAt: new Date().toISOString(), products, targetPages, targetVersions, seo, aliases, media,
        banners, leadLinks, eventLinks, viewLinks, shipping, candidates,
        sharedPages: sharedPages.map(({ row }) => row), sharedNav: sharedNav.map(({ row }) => row),
        sharedPageVersions: sharedPageVersions.map(({ row }) => row), sharedNavVersions: sharedNavVersions.map(({ row }) => row),
        sections: sections.map(({ row }) => row),
      });
      if (!backupKey) throw new Error("The backup was not verified.");
    }
    for (const { row, draft, published } of sharedPages) await tx.sitePage.update({ where: { id: row.id }, data: { draftContent: json(draft), ...(published === null ? {} : { publishedContent: json(published) }), updatedAt: row.updatedAt } });
    for (const { row, draft, published } of sharedNav) await tx.navigationDocument.update({ where: { id: row.id }, data: { draftContent: json(draft), ...(published === null ? {} : { publishedContent: json(published) }), updatedAt: row.updatedAt } });
    for (const { row, snapshot } of sharedPageVersions) await tx.pageVersion.update({ where: { id: row.id }, data: { snapshot: json(snapshot) } });
    for (const { row, snapshot } of sharedNavVersions) await tx.navigationVersion.update({ where: { id: row.id }, data: { snapshot: json(snapshot) } });
    for (const { row, content } of sections) await tx.productSection.update({ where: { id: row.id }, data: { content: json(content), updatedAt: row.updatedAt } });
    for (const row of banners) await tx.banner.update({ where: { id: row.id }, data: { buttonUrl: null, buttonText: null, updatedAt: row.updatedAt } });
    countDeleted(await tx.machineSearchAlias.deleteMany({ where: { id: { in: aliases.map(({ id }) => id) } } }), aliases);
    countDeleted(await tx.mediaReference.deleteMany({ where: { id: { in: media.map(({ id }) => id) } } }), media);
    countDeleted(await tx.seoRecord.deleteMany({ where: { id: { in: seo.map(({ id }) => id) } } }), seo);
    countDeleted(await tx.sitePage.deleteMany({ where: { id: { in: pageIds } } }), targetPages);
    countDeleted(await tx.product.deleteMany({ where: { id: whereProduct } }), products);
    if (protectedBaseline !== digest([await protectedProducts(), await protectedSeo(), await protectedCounts()])) {
      throw new Error("Protected product, SEO or historical record verification failed; rolled back.");
    }
    return {
      products: products.map(({ id, slug, name }) => ({ id, slug, name })),
      totalBefore: before.length + products.length, totalAfter: before.length,
      pages: targetPages.map(({ id, slug }) => ({ id, slug })), pageVersions: targetVersions.length, seo: seo.length, aliases: aliases.length,
      sections: products.reduce((count, product) => count + product.sections.length, 0),
      models: modelIds.length, parameterValues: products.reduce((sum, product) => sum + product.models.reduce((count, model) => count + model.values.length, 0), 0),
      mediaReferences: media.length, changedDocuments: updates, backupKey,
      preservedHistoricalLinks: { leads: leadLinks.length, events: eventLinks.length, pageViews: viewLinks.length, shipping: shipping.length, applicationCandidates: candidates.length },
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 120_000 });
}

async function saveBackup(snapshot: unknown) {
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(gzipSync(JSON.stringify(snapshot))), cipher.final()]);
  const body = Buffer.from(JSON.stringify({
    version: 1, cipher: "AES-256-GCM", compression: "gzip", wrap: "RSA-OAEP-SHA256",
    key: publicEncrypt({ key: recoveryKey, oaepHash: "sha256" }, key).toString("base64"),
    iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64"),
  }));
  key.fill(0);
  const objectKey = `media/private-backups/zyron-retire-three-${randomUUID()}.json.enc`;
  const storage = createS3StorageFromEnvironment();
  await storage.put({ key: objectKey, body, contentType: "application/octet-stream", cacheControl: "private, no-store" });
  if (!Buffer.from((await storage.get(objectKey)).body).equals(body)) throw new Error("Backup read-back did not match.");
  return objectKey;
}

async function main() {
  if (!isRetirementRelease(process.env) || !process.argv.includes("--apply")) throw new Error("Production retirement gate is closed.");
  if (!process.env.DATABASE_URL) throw new Error("Production database not configured.");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const result = await retireProducts(db, saveBackup);
    console.log("Verified product retirement:", JSON.stringify(result));
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    // SDK error bodies can contain private request data; never log them.
    console.error("Product retirement aborted:", error instanceof Error ? error.name : "unknown error");
    process.exitCode = 1;
  });
}
