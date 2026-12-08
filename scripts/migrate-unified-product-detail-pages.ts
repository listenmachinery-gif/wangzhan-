import { basename } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import { products as legacyProducts } from "../data/products";
import { can, ROLES, type Principal, type RoleKey } from "../lib/auth/permissions";
import { upgradeHydraulicGuillotineProductDetailContent } from "../lib/product-detail/hydraulic-guillotine-content";
import { createProductDetailDraft, productDetailDocument, type ProductDetailMigrationSource } from "../lib/product-detail/migration";
import { planProductDetailDrafts } from "../lib/product-detail/migration-plan";
import { parsePageDocument, PageService } from "../lib/services/page-service";

type DatabaseProduct = Awaited<ReturnType<typeof loadProducts>>[number];

function safePageDocument(value: unknown) {
  try { return parsePageDocument(value); } catch { return null; }
}

function key(value: string, used: Set<string>) {
  const base = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "field";
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) candidate = `${base}-${suffix++}`;
  used.add(candidate);
  return candidate;
}

function technicalModule(product: DatabaseProduct) {
  const definitions = new Map<string, { name: string; unit: string; position: number }>();
  for (const model of product.models) for (const value of model.values) definitions.set(value.field.id, { name: value.field.name, unit: value.field.unit ?? "", position: value.field.position });
  const ordered = [...definitions.entries()].sort((left, right) => left[1].position - right[1].position || left[1].name.localeCompare(right[1].name));
  if (!product.models.length || !ordered.length) return null;
  const used = new Set<string>(["model"]);
  const columns = [{ key: "model", label: "Model", unit: "" }, ...ordered.map(([fieldId, field]) => ({ fieldId, key: key(field.name, used), label: field.name, unit: field.unit }))];
  const rows = product.models.map((model) => {
    const values = new Map(model.values.map((value) => [value.fieldId, value.value]));
    return Object.fromEntries(columns.map((column) => [column.key, "fieldId" in column ? values.get(column.fieldId) ?? "" : model.name]));
  });
  return { type: "TECHNICAL", data: { title: "Technical Specifications", columns: columns.map(({ key: columnKey, label, unit }) => ({ key: columnKey, label, unit })), rows } };
}

function productSource(product: DatabaseProduct): ProductDetailMigrationSource {
  const legacy = legacyProducts.find((item) => item.id === product.slug);
  const modules = product.sections.map((section) => ({ type: String(section.type), data: section.content }));
  const technical = technicalModule(product);
  if (technical && !modules.some((item) => item.type === "TECHNICAL")) modules.push(technical);
  const hero = modules.find((item) => item.type === "HERO")?.data as { images?: { desktop?: unknown; alt?: unknown } } | undefined;
  const image = typeof hero?.images?.desktop === "string" && hero.images.desktop.startsWith("/") ? hero.images.desktop : legacy?.image ?? "/products/product-center-hero.png";
  const imageAlt = typeof hero?.images?.alt === "string" && hero.images.alt ? hero.images.alt : legacy?.name ?? product.name;
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    summary: product.summary,
    description: product.description,
    categoryName: product.category.name,
    image,
    imageAlt,
    modules,
    legacy: {
      highlights: legacy?.highlights ?? [],
      specs: legacy?.specs ?? [],
      applications: legacy?.applications ?? [],
      options: legacy?.options ?? [],
    },
  };
}

async function loadProducts(database: PrismaClient) {
  return database.product.findMany({
    where: { status: { not: "ARCHIVED" } },
    include: {
      category: { select: { name: true, slug: true } },
      sections: { where: { visible: true }, orderBy: [{ position: "asc" }, { type: "asc" }] },
      models: { where: { active: true }, orderBy: [{ position: "asc" }, { name: "asc" }], include: { values: { include: { field: true } } } },
    },
    orderBy: [{ category: { position: "asc" } }, { position: "asc" }, { slug: "asc" }],
  });
}

async function migrationPrincipal(database: PrismaClient, email: string): Promise<Principal> {
  const user = await database.user.findUnique({ where: { email }, include: { roles: { include: { role: true } } } });
  if (!user || !user.isActive) throw new Error(`Active page editor not found: ${email}`);
  const roles = user.roles.map(({ role }) => role.key).filter((role): role is RoleKey => ROLES.includes(role as RoleKey));
  const principal = { id: user.id, email: user.email, name: user.name, roles } satisfies Principal;
  if (!can(principal, "page.write") || !can(principal, "page.publish")) {
    throw new Error("The migration user must have page editing and publishing permission.");
  }
  return principal;
}

export async function migrateUnifiedProductDetailPages({
  database,
  apply = false,
  publishReady = false,
  editorEmail = "admin@zyroncnc.com",
}: {
  database: PrismaClient;
  apply?: boolean;
  publishReady?: boolean;
  editorEmail?: string;
}) {
  const products = await loadProducts(database);
  const pages = await database.sitePage.findMany({
    where: { pageType: "PRODUCT", slug: { startsWith: "product-" } },
    select: { id: true, slug: true, version: true, draftContent: true, publishedAt: true, publishedContent: true },
  });
  const plan = planProductDetailDrafts(
    products,
    pages.map((page) => ({
      id: page.id,
      slug: page.slug,
      version: page.version,
      draft: safePageDocument(page.draftContent),
      published: Boolean(page.publishedAt && page.publishedContent),
    })),
    { refreshNeedsReview: true },
  );
  const sources = new Map(products.map((product) => [product.id, productSource(product)]));
  const drafts = new Map([...sources].map(([id, source]) => {
    const draft = createProductDetailDraft(source);
    return [id, source.slug === "hydraulic-guillotine-shear" ? upgradeHydraulicGuillotineProductDetailContent(draft) : draft];
  }));
  const completeness = products.map((product) => {
    const draft = drafts.get(product.id)!;
    return { productId: product.id, slug: product.slug, category: product.category.slug, status: draft.migrationStatus, reviewNotes: draft.reviewNotes };
  });
  const report = {
    mode: apply ? "apply" as const : "dry-run" as const,
    totalProducts: products.length,
    createCount: plan.create.length,
    updateCount: plan.update.length,
    preservedCount: plan.preserve.length,
    blockedCount: plan.blocked.length,
    readyCount: completeness.filter((item) => item.status === "ready").length,
    needsReviewCount: completeness.filter((item) => item.status === "needs-review").length,
    needsReviewSlugs: completeness.filter((item) => item.status === "needs-review").map((item) => item.slug),
    blocked: plan.blocked,
    createdPageIds: [] as string[],
    updatedPageIds: [] as string[],
    publishedPageIds: [] as string[],
  };
  if (!apply) return report;

  const principal = await migrationPrincipal(database, editorEmail.trim().toLowerCase());
  const service = new PageService(database, () => undefined);
  for (const item of plan.create) {
    const source = sources.get(item.productId)!;
    const page = await service.create(principal, { name: `${source.name} Product Detail`, slug: item.pageSlug, pageType: "PRODUCT", document: productDetailDocument(drafts.get(item.productId)!) });
    report.createdPageIds.push(page.id);
    const draft = drafts.get(item.productId)!;
    if (publishReady && draft.migrationStatus === "ready" && !draft.reviewNotes.length) {
      const published = await service.publish(principal, page.id, { version: page.version });
      report.publishedPageIds.push(published.id);
    }
  }
  for (const item of plan.update) {
    const source = sources.get(item.productId)!;
    const page = await service.saveDraft(principal, item.pageId, { name: `${source.name} Product Detail`, version: item.version, document: productDetailDocument(drafts.get(item.productId)!) });
    report.updatedPageIds.push(page.id);
    const draft = drafts.get(item.productId)!;
    if (publishReady && draft.migrationStatus === "ready" && !draft.reviewNotes.length) {
      const published = await service.publish(principal, page.id, { version: page.version });
      report.publishedPageIds.push(published.id);
    }
  }
  return report;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required.");
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const result = await migrateUnifiedProductDetailPages({
      database,
      apply: process.argv.includes("--apply"),
      publishReady: process.argv.includes("--publish-ready"),
      editorEmail: process.env.TARGET_ADMIN_EMAIL ?? "admin@zyroncnc.com",
    });
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await database.$disconnect();
  }
}

if (process.argv[1] && basename(process.argv[1]).replace(/\.[^.]+$/, "") === "migrate-unified-product-detail-pages") {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
