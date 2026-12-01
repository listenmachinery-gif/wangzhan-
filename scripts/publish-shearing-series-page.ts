import { pathToFileURL } from "node:url";

import type { PrismaClient } from "@prisma/client";

import { ROLES, type Principal, type RoleKey } from "@/lib/auth/permissions";
import { createDefaultCategoryPageDocument } from "@/lib/category-page/defaults";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";
import { db } from "@/lib/db/client";
import { shouldPublishShearingSeriesPage } from "@/lib/deployment/shearing-series-publication-gate";
import { getPublishedCategoryBySlug } from "@/lib/repositories/category-repository";
import { toPublicCategory, toPublicProduct } from "@/lib/repositories/public-catalogue-view";
import { parsePageDocument, PageService } from "@/lib/services/page-service";

const categorySlug = "shearing-machines";
const pageSlug = `series-${categorySlug}`;
const requiredProductSlugs = [
  "hydraulic-guillotine-shear",
  "hydraulic-swing-beam-shear",
  "energy-saving-electric-shearing-machine",
  "small-electric-shearing-machine",
  "foot-operated-shearing-machine",
] as const;

type PublishEnvironment = Record<string, string | undefined>;

function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => [key, canonicalJson(item)]));
  }
  return value;
}

function sameValue(left: unknown, right: unknown) {
  return JSON.stringify(canonicalJson(left)) === JSON.stringify(canonicalJson(right));
}

async function productionPrincipal(database: PrismaClient, email: string): Promise<Principal> {
  const user = await database.user.findUnique({
    where: { email },
    include: { roles: { include: { role: true } } },
  });
  if (!user || !user.isActive) throw new Error(`Active publishing administrator not found: ${email}`);
  const roles = user.roles.map(({ role }) => role.key).filter((role): role is RoleKey => ROLES.includes(role as RoleKey));
  if (!roles.length) throw new Error(`Publishing administrator has no recognized role: ${email}`);
  return { id: user.id, email: user.email, name: user.name, roles };
}

export async function publishShearingSeriesPage({
  database,
  env,
  apply = false,
  revalidate = () => undefined,
}: {
  database: PrismaClient;
  env: PublishEnvironment;
  apply?: boolean;
  revalidate?: (path: string) => void | Promise<void>;
}) {
  if (!apply) throw new Error("Shearing series publisher is in preview mode. Pass --apply to write.");
  if (!shouldPublishShearingSeriesPage(env)) {
    throw new Error("Shearing series production approval gate is closed; no content was changed.");
  }
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required for Shearing Machines series publication.");

  const publishedCategory = await getPublishedCategoryBySlug(categorySlug, { database });
  if (!publishedCategory) throw new Error("Published Shearing Machines category was not found.");
  const presentSlugs = new Set(publishedCategory.products.map((product) => product.slug));
  const missingProducts = requiredProductSlugs.filter((slug) => !presentSlugs.has(slug));
  if (missingProducts.length) {
    throw new Error(`Shearing series publication is missing required products: ${missingProducts.join(", ")}`);
  }

  const publicCategory = toPublicCategory(publishedCategory);
  const category: CategoryPageCategory = {
    id: publishedCategory.id,
    slug: publicCategory.id,
    name: publicCategory.name,
    summary: publicCategory.summary,
    description: publicCategory.description,
    heroImage: publicCategory.heroImage,
    capability: publicCategory.capability,
  };
  const products: CategoryPageProduct[] = publishedCategory.products.map((product) => {
    const publicProduct = toPublicProduct(product, publicCategory);
    return {
      id: product.id,
      slug: publicProduct.id,
      name: publicProduct.name,
      summary: publicProduct.tagline,
      image: publicProduct.image,
    };
  });
  const document = createDefaultCategoryPageDocument(category, products);
  const principal = await productionPrincipal(database, env.TARGET_ADMIN_EMAIL?.trim().toLowerCase() || "admin@zyroncnc.com");
  const service = new PageService(database, revalidate);
  let page = await service.getBySlug(principal, pageSlug);
  let changed = false;

  if (!page) {
    page = await service.create(principal, {
      name: "Shearing Machines Series Page",
      slug: pageSlug,
      pageType: "CATEGORY",
      document,
    });
    changed = true;
  } else {
    const draft = parsePageDocument(page.draftContent);
    const published = page.publishedContent ? parsePageDocument(page.publishedContent) : null;
    if (!sameValue(draft, document) || !published || !sameValue(published, document)) {
      page = await service.saveDraft(principal, page.id, {
        version: page.version,
        name: "Shearing Machines Series Page",
        document,
      });
      changed = true;
    }
  }

  if (changed || page.status !== "PUBLISHED") {
    page = await service.publish(principal, page.id, { version: page.version });
  }
  return { changed, pageId: page.id, version: page.version, productCount: products.length };
}

async function main() {
  try {
    const result = await publishShearingSeriesPage({
      database: db,
      env: process.env,
      apply: process.argv.includes("--apply"),
    });
    console.log(`Shearing Machines series page ${result.changed ? "published" : "already current"}: page=${result.pageId} version=${result.version} products=${result.productCount}`);
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Shearing Machines series publication failed.");
    process.exitCode = 1;
  });
}
