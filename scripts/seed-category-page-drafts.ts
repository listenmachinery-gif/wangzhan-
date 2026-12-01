import { pathToFileURL } from "node:url";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import { productCategories as legacyCategories, products as legacyProducts } from "../data/products";
import { ROLES, type Principal, type RoleKey } from "../lib/auth/permissions";
import { createDefaultCategoryPageDocument } from "../lib/category-page/defaults";
import type { CategoryPageCategory, CategoryPageProduct } from "../lib/category-page/types";
import { PageService } from "../lib/services/page-service";

type SeedCategory = { id: string; slug: string; name: string };
type ExistingCategoryPage = { id: string; slug: string; version: number };

export function planCategoryPageDrafts(
  categories: SeedCategory[],
  existingPages: ExistingCategoryPage[],
) {
  const pagesBySlug = new Map(existingPages.map((page) => [page.slug, page]));
  const create: Array<SeedCategory & { pageSlug: string }> = [];
  const preserve: Array<{
    categoryId: string;
    categorySlug: string;
    pageId: string;
    pageSlug: string;
    version: number;
  }> = [];

  for (const category of categories) {
    const pageSlug = `series-${category.slug}`;
    const existing = pagesBySlug.get(pageSlug);
    if (existing) {
      preserve.push({
        categoryId: category.id,
        categorySlug: category.slug,
        pageId: existing.id,
        pageSlug,
        version: existing.version,
      });
    } else {
      create.push({ ...category, pageSlug });
    }
  }

  return { create, preserve };
}

async function seedPrincipal(database: PrismaClient, email: string): Promise<Principal> {
  const user = await database.user.findUnique({
    where: { email },
    include: { roles: { include: { role: true } } },
  });
  if (!user || !user.isActive) throw new Error(`Active category-page editor not found: ${email}`);
  const roles = user.roles
    .map(({ role }) => role.key)
    .filter((role): role is RoleKey => ROLES.includes(role as RoleKey));
  if (!roles.length) throw new Error(`Category-page editor has no recognized role: ${email}`);
  return { id: user.id, email: user.email, name: user.name, roles };
}

function categoryContext(
  row: {
    id: string;
    slug: string;
    name: string;
    summary: string | null;
    description: string | null;
    products: Array<{ id: string; slug: string; name: string; summary: string }>;
  },
): { category: CategoryPageCategory; products: CategoryPageProduct[] } {
  const legacyCategory = legacyCategories.find((category) => category.id === row.slug);
  const fallbackImage = "/products/product-center-hero.png";
  return {
    category: {
      id: row.id,
      slug: row.slug,
      name: row.name,
      summary: row.summary,
      description: row.description,
      heroImage: legacyCategory?.heroImage ?? fallbackImage,
      capability: legacyCategory?.capability ?? row.summary ?? row.name,
    },
    products: row.products.map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      summary: product.summary,
      image: legacyProducts.find((item) => item.id === product.slug)?.image ?? fallbackImage,
    })),
  };
}

export async function seedCategoryPageDrafts({
  database,
  apply = false,
  editorEmail = "admin@zyroncnc.com",
}: {
  database: PrismaClient;
  apply?: boolean;
  editorEmail?: string;
}) {
  const categoryOrder = new Map(legacyCategories.map((category, index) => [category.id, index]));
  const categoryRows = await database.productCategory.findMany({
    where: { slug: { in: legacyCategories.map((category) => category.id) } },
    select: {
      id: true,
      slug: true,
      name: true,
      summary: true,
      description: true,
      products: {
        where: { status: { not: "ARCHIVED" } },
        select: { id: true, slug: true, name: true, summary: true },
        orderBy: [{ position: "asc" }, { slug: "asc" }],
      },
    },
  });
  categoryRows.sort((left, right) => (categoryOrder.get(left.slug) ?? 999) - (categoryOrder.get(right.slug) ?? 999));
  const existingPages = await database.sitePage.findMany({
    where: { pageType: "CATEGORY", slug: { startsWith: "series-" } },
    select: { id: true, slug: true, version: true },
  });
  const plan = planCategoryPageDrafts(categoryRows, existingPages);
  const missingCategorySlugs = legacyCategories
    .map((category) => category.id)
    .filter((slug) => !categoryRows.some((category) => category.slug === slug));

  if (!apply || plan.create.length === 0) {
    return { mode: apply ? "apply" as const : "dry-run" as const, ...plan, missingCategorySlugs, created: [] as string[] };
  }

  const principal = await seedPrincipal(database, editorEmail.trim().toLowerCase());
  const service = new PageService(database, () => undefined);
  const rowsById = new Map(categoryRows.map((category) => [category.id, category]));
  const created: string[] = [];
  for (const item of plan.create) {
    const row = rowsById.get(item.id);
    if (!row) continue;
    const context = categoryContext(row);
    const page = await service.create(principal, {
      name: `${row.name} Category Page`,
      slug: item.pageSlug,
      pageType: "CATEGORY",
      document: createDefaultCategoryPageDocument(context.category, context.products),
    });
    created.push(page.id);
  }

  return { mode: "apply" as const, ...plan, missingCategorySlugs, created };
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required.");
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const result = await seedCategoryPageDrafts({
      database,
      apply: process.argv.includes("--apply"),
      editorEmail: process.env.TARGET_ADMIN_EMAIL,
    });
    console.log(JSON.stringify(result, null, 2));
    if (!process.argv.includes("--apply")) {
      console.log("Dry run only. Re-run with --apply to create missing drafts; existing category pages will remain unchanged.");
    }
  } finally {
    await database.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Category-page draft initialization failed.");
    process.exitCode = 1;
  });
}
