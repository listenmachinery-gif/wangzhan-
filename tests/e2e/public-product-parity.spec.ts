import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";

import { importLegacyCatalogue } from "../../lib/migration/catalogue-importer";
import { readLegacyCatalogue } from "../../lib/migration/legacy-product-reader";
import { createProductDetailDraft, productDetailDocument } from "../../lib/product-detail/migration";

const execFileAsync = promisify(execFile);

let connectionString: string;

test.beforeAll(async () => {
  connectionString = process.env.DATABASE_URL ?? "";
  if (!connectionString) throw new Error("DATABASE_URL is required for E2E tests.");
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  await database.sitePage.deleteMany({
    where: { pageType: "PRODUCT", slug: { startsWith: "product-" } },
  });
  await database.mediaReference.deleteMany({ where: { entityType: "Product" } });
  await database.product.deleteMany();
  await database.productCategory.deleteMany();
  const catalogue = await readLegacyCatalogue({ includePageContent: true });
  await importLegacyCatalogue({ database, catalogue, write: true });
  const role = await database.role.upsert({
    where: { key: "SUPER_ADMIN" },
    update: {},
    create: { key: "SUPER_ADMIN", name: "Super Administrator" },
  });
  const administrator = await database.user.upsert({
    where: { email: "admin@zyroncnc.com" },
    update: { isActive: true },
    create: { email: "admin@zyroncnc.com", name: "E2E Publisher", passwordHash: "e2e", isActive: true },
  });
  await database.userRole.createMany({ data: [{ userId: administrator.id, roleId: role.id }], skipDuplicates: true });
  await execFileAsync(
    process.execPath,
    ["--conditions=react-server", "--import", "tsx", "scripts/migrate-unified-product-detail-pages.ts", "--apply", "--publish-ready"],
    { cwd: process.cwd(), env: process.env },
  );
  const category = await database.productCategory.create({
    data: {
      slug: "cms-only-test-category",
      name: "CMS Only Test Category",
      summary: "Created entirely in the CMS.",
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });
  const cmsProduct = await database.product.create({
    data: {
      categoryId: category.id,
      slug: "cms-only-test-machine",
      name: "CMS Only Test Machine",
      summary: "Created entirely in the CMS.",
      status: "PUBLISHED",
      publishedAt: new Date(),
      sections: {
        create: {
          type: "HERO",
          position: 0,
          content: {
            eyebrow: "CMS Product",
            title: "CMS Only Test Machine",
            subtitle: "Created entirely in the CMS.",
            images: { desktop: "/_optimized/products/product-center-hero.webp", alt: "CMS only test machine" },
            primaryCta: { label: "Request a Quote", href: "/contact" },
          } as Prisma.InputJsonValue,
        },
      },
    },
  });
  const cmsContent = createProductDetailDraft({
    productId: cmsProduct.id,
    slug: cmsProduct.slug,
    name: cmsProduct.name,
    summary: cmsProduct.summary,
    description: cmsProduct.description,
    categoryName: category.name,
    image: "/_optimized/products/product-center-hero.webp",
    imageAlt: "CMS only test machine",
    modules: [{
      type: "HERO",
      data: {
        eyebrow: "CMS Product",
        title: "CMS Only Test Machine",
        intro: "Created entirely in the CMS.",
        images: { desktop: "/_optimized/products/product-center-hero.webp", alt: "CMS only test machine" },
      },
    }],
    legacy: {
      highlights: ["CMS managed product"],
      specs: [{ label: "Model", value: "CMS-100" }],
      applications: ["CMS verification"],
      options: ["CMS configuration"],
    },
  });
  const cmsDocument = productDetailDocument(cmsContent) as unknown as Prisma.InputJsonValue;
  await database.sitePage.create({
    data: {
      name: "CMS Only Test Machine Product Detail",
      slug: "product-cms-only-test-machine",
      pageType: "PRODUCT",
      status: "PUBLISHED",
      draftContent: cmsDocument,
      publishedContent: cmsDocument,
      publishedVersion: 1,
      publishedAt: new Date(),
    },
  });
  await database.$disconnect();
});

test.afterAll(async () => {
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  await database.product.updateMany({
    where: { slug: "foot-shear" },
    data: { status: "PUBLISHED", publishedAt: new Date() },
  });
  await database.sitePage.deleteMany({ where: { slug: "product-cms-only-test-machine" } });
  await database.product.deleteMany({ where: { slug: "cms-only-test-machine" } });
  await database.productCategory.deleteMany({ where: { slug: "cms-only-test-category" } });
  await database.$disconnect();
});

test("renders database-published products at unchanged URLs with the shared layout", async ({ page }) => {
  await page.goto("/products/small-electric-shearing-machine");
  await expect(page).toHaveURL(/\/products\/small-electric-shearing-machine$/);
  await expect(page.locator("[data-product-detail-page='compact-electric-shearing-machine']")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: /Electric Shearing Machine/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Product sections" })).toBeVisible();
  await expect(page.locator("main > section")).toHaveCount(8);
  await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", /\/products\/small-electric-shearing-machine$/);
  await page.getByRole("link", { name: "View Specifications" }).click();
  await expect(page).toHaveURL(/#technical-specifications$/);
  await expect(page.locator("section#technical-specifications")).toBeInViewport();
  await expect(page.getByRole("link", { name: "Request a Quote" }).first()).toHaveAttribute("href", "#request-a-quote");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("section#technical-specifications .overflow-x-auto")).toHaveCSS("overflow-x", "auto");
});

test("makes a CMS-only product discoverable with metadata and media", async ({ page }) => {
  await page.goto("/products/cms-only-test-machine");
  await expect(page.getByRole("heading", { level: 1, name: "CMS Only Test Machine" })).toBeVisible();
  await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", /\/products\/cms-only-test-machine$/);
  await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", /\/products\/product-center-hero\.png$/);

  await page.goto("/products/series/cms-only-test-category");
  await expect(page.getByRole("heading", { level: 1, name: "CMS Only Test Category" })).toBeVisible();
  await expect(page.getByRole("link", { name: "CMS Only Test Machine" })).toBeVisible();
});

test("keeps representative family slugs and source names unchanged", async ({ page }) => {
  const representatives = [
    ["nc-hydraulic-press-brake", "NC Hydraulic Press Brake"],
    ["single-table-fiber-laser-cutting-machine", "Single-Table Fiber Laser Cutting Machine"],
    ["hydraulic-four-roll-plate-rolling-machine", "Hydraulic Four-Roll Plate Rolling Machine"],
    ["mechanical-punch-press", "Mechanical Punch Press"],
    ["u-shaped-auto-duct-production-line-5", "U-Shaped Auto Duct Production Line 5"],
    ["dual-shaft-shredder", "Dual Shaft Shredder"],
  ] as const;
  for (const [slug, name] of representatives) {
    await page.goto(`/products/${slug}`);
    await expect(page).toHaveURL(new RegExp(`/products/${slug}$`));
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  }
});

test("retired products and historical aliases return a real 410", async ({ request }) => {
  for (const slug of ["four-column-hydraulic-press", "exchange-table-fiber-laser-cutting-machine", "reel-shear-beading-machine", "slitting-and-beading-machine", "roller-shear-beading-machine"]) {
    expect((await request.get(`/products/${slug}`, { maxRedirects: 0 })).status()).toBe(410);
  }
});

test("published listings come from the database and drafts return 404", async ({ page }) => {
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  const publishedShearingProducts = await database.product.count({
    where: { category: { slug: "shearing-machines" }, status: "PUBLISHED" },
  });
  await page.goto("/products");
  await expect(page.getByRole("tablist", { name: "Machine categories" }).getByRole("tab")).toHaveCount(8);
  await expect(page.getByRole("tab", { name: "02 Bending" })).toHaveAttribute("aria-selected", "true");
  await page.goto("/products/series/shearing-machines");
  await expect(page.locator("[data-category-product-card]")).toHaveCount(publishedShearingProducts);

  await database.product.update({ where: { slug: "foot-shear" }, data: { status: "DRAFT", publishedAt: null } });
  await database.$disconnect();
  const response = await page.goto("/products/foot-shear");
  expect(response?.status()).toBe(404);
  const sitemap = await page.request.get("/sitemap.xml");
  const sitemapXml = await sitemap.text();
  expect(sitemapXml).not.toContain("/products/foot-shear");
  expect(sitemapXml).toContain("/products/cms-only-test-machine");
  expect(sitemapXml).toContain("/products/series/cms-only-test-category");
});
