import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@prisma/client";
import { hash } from "argon2";
import { expect, test } from "@playwright/test";

import { productCategories } from "../../data/products";
import { createDefaultCategoryPageDocument } from "../../lib/category-page/defaults";

const adminEmail = "category-pages-e2e@zyron.test";
const adminPassword = "category-pages-e2e-secure-password";
const categorySlugs = productCategories.map((category) => category.id);
let shearingCategoryId = "";
let shearingPageId = "";

function database() {
  const connectionString = process.env.DATABASE_URL ?? "";
  if (!connectionString || connectionString !== process.env.TEST_DATABASE_URL || !new URL(connectionString).pathname.endsWith("_test")) {
    throw new Error("Category page E2E requires the isolated _test database.");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

test.beforeAll(async () => {
  const db = database();
  const role = await db.role.upsert({ where: { key: "CONTENT_EDITOR" }, update: {}, create: { key: "CONTENT_EDITOR", name: "Content Editor" } });
  const user = await db.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: await hash(adminPassword), isActive: true },
    create: { email: adminEmail, name: "Category Pages E2E Editor", passwordHash: await hash(adminPassword) },
  });
  await db.userRole.upsert({ where: { userId_roleId: { userId: user.id, roleId: role.id } }, update: {}, create: { userId: user.id, roleId: role.id } });

  const existingPages = await db.sitePage.findMany({ where: { slug: { in: categorySlugs.map((slug) => `series-${slug}`) } }, select: { id: true } });
  if (existingPages.length) {
    await db.auditLog.deleteMany({ where: { entityType: "SitePage", entityId: { in: existingPages.map(({ id }) => id) } } });
    await db.sitePage.deleteMany({ where: { id: { in: existingPages.map(({ id }) => id) } } });
  }

  for (const [position, legacy] of productCategories.entries()) {
    const category = await db.productCategory.upsert({
      where: { slug: legacy.id },
      update: { name: legacy.name, summary: legacy.summary, description: legacy.description, status: "PUBLISHED", publishedAt: new Date(), position },
      create: { slug: legacy.id, name: legacy.name, summary: legacy.summary, description: legacy.description, status: "PUBLISHED", publishedAt: new Date(), position },
    });
    const product = await db.product.upsert({
      where: { slug: `e2e-${legacy.id}` },
      update: { categoryId: category.id, name: `E2E ${legacy.navLabel}`, summary: legacy.summary, status: "PUBLISHED", publishedAt: new Date(), position: 0 },
      create: { categoryId: category.id, slug: `e2e-${legacy.id}`, name: `E2E ${legacy.navLabel}`, summary: legacy.summary, status: "PUBLISHED", publishedAt: new Date(), position: 0 },
    });
    const document = createDefaultCategoryPageDocument({
      id: category.id,
      slug: category.slug,
      name: category.name,
      summary: category.summary,
      description: category.description,
      heroImage: legacy.heroImage,
      capability: legacy.capability,
    }, [{ id: product.id, slug: product.slug, name: product.name, summary: product.summary, image: legacy.image }]);
    const page = await db.sitePage.create({
      data: {
        name: `${category.name} Category Page`, slug: `series-${category.slug}`, pageType: "CATEGORY",
        draftContent: document as unknown as Prisma.InputJsonValue,
        publishedContent: document as unknown as Prisma.InputJsonValue,
        status: "PUBLISHED", publishedVersion: 1, publishedAt: new Date(),
      },
    });
    await db.pageVersion.create({ data: { pageId: page.id, version: 1, snapshot: document as unknown as Prisma.InputJsonValue, action: "PUBLISH", createdById: user.id, publishedAt: new Date() } });
    if (legacy.id === "shearing-machines") {
      shearingCategoryId = category.id;
      shearingPageId = page.id;
    }
  }
  await db.$disconnect();
});

test.afterAll(async () => {
  const db = database();
  const pages = await db.sitePage.findMany({ where: { slug: { in: categorySlugs.map((slug) => `series-${slug}`) } }, select: { id: true } });
  await db.auditLog.deleteMany({ where: { entityType: "SitePage", entityId: { in: pages.map(({ id }) => id) } } });
  await db.sitePage.deleteMany({ where: { id: { in: pages.map(({ id }) => id) } } });
  await db.$disconnect();
});

test("all eight category routes use the shared category template", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const slug of categorySlugs) {
    const response = await page.goto(`/products/series/${slug}`, { waitUntil: "domcontentloaded" });
    expect(response?.ok(), slug).toBe(true);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main.categoryPage")).toBeVisible();
    await expect(page.locator('[data-page-node="category-hero"]')).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Category sections" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), slug).toBe(true);
  }
});

test("the seven upgraded categories share the Shearing module order, sticky navigation and responsive containment", async ({ page }) => {
  const upgradedSlugs = categorySlugs.filter((slug) => slug !== "shearing-machines");
  const expectedOrder = [
    "hero",
    "overview",
    "product-range",
    "machine-comparison",
    "machine-selector",
    "core-components",
    "faq",
    "industry-applications",
    "get-a-quote",
  ];

  for (const slug of upgradedSlugs) {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/products/series/${slug}`, { waitUntil: "domcontentloaded" });
      const order = await page.locator(expectedOrder.map((id) => `#${id}`).join(", ")).evaluateAll((elements) =>
        elements.map((element) => element.id),
      );
      expect(order, `${slug} at ${width}px`).toEqual(expectedOrder);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${slug} at ${width}px`).toBe(true);
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/products/series/${slug}`, { waitUntil: "domcontentloaded" });
    const stickyNavigation = page.locator("[data-category-sticky-navigation]");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.65));
    await expect.poll(async () => Math.round((await stickyNavigation.boundingBox())?.y ?? -1)).toBe(72);
  }
});

const viewports = [
  ["desktop-1920", 1920, 1080],
  ["desktop-1752", 1752, 897],
  ["desktop-1440", 1440, 900],
  ["desktop-1280", 1280, 800],
  ["tablet-768", 768, 1024],
  ["mobile-390", 390, 844],
] as const;

for (const [name, width, height] of viewports) {
  test(`shearing category has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.context().addCookies([{ name: "zyron_analytics_consent", value: "rejected", domain: "127.0.0.1", path: "/" }]);
    await page.goto("/products/series/shearing-machines", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: /Industrial Shearing Machines/ })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.evaluate(async () => {
      const step = Math.max(window.innerHeight, 600);
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => window.setTimeout(resolve, 30));
      }
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `.playwright/screenshots/category-pages/${name}.png`, fullPage: true });
    const coreComponents = page.locator("#core-components");
    await expect(coreComponents).toBeVisible();
    await coreComponents.scrollIntoViewIfNeeded();
    await expect.poll(() => coreComponents.locator("img").evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    await coreComponents.screenshot({ path: `.playwright/screenshots/category-pages/${name}-core-components.png` });
  });
}

test("shearing comparison table fits every desktop viewport without internal horizontal scrolling", async ({ page }) => {
  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/products/series/shearing-machines", { waitUntil: "domcontentloaded" });
    const comparisonScroller = page.locator(".categoryComparisonMatrixScroller");
    await expect(comparisonScroller).toBeVisible();
    const metrics = await comparisonScroller.evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    expect(metrics.scrollWidth, `${width}px comparison table`).toBeLessThanOrEqual(metrics.clientWidth + 1);
  }
});

test("laser comparison reuses the shearing table at desktop and mobile breakpoints", async ({ page }) => {
  const route = "/products/series/laser-cutting-machines";
  await page.context().addCookies([{ name: "zyron_analytics_consent", value: "rejected", domain: "127.0.0.1", path: "/" }]);
  const expectedRows = [
    "Primary Cutting Application",
    "Cutting Format & Workpiece Geometry",
    "Machine Structure & Motion System",
    "Material Compatibility & Capacity",
    "Laser Power & Cutting Performance",
    "Cutting Accuracy & Edge Quality",
    "CNC Control & Automation",
    "Production Efficiency & Key Advantage",
  ];

  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const comparison = page.locator("#machine-comparison");
    await expect(comparison.getByRole("heading", { level: 2, name: "Find the Right Fiber Laser Cutting Solution for Your Production." })).toBeVisible();
    await expect(comparison.locator("thead th[scope=col]")).toHaveCount(4);
    await expect(comparison.locator("tbody th[scope=row]")).toHaveText(expectedRows);
    await expect(comparison.locator("tbody tr")).toHaveCount(8);
    await expect(comparison.locator("img")).toHaveCount(0);
    await expect(comparison.getByRole("link", { name: "GET MACHINE RECOMMENDATION" })).toHaveAttribute("href", "#machine-selector");

    const metrics = await comparison.locator(".categoryComparisonMatrixScroller").evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    expect(metrics.scrollWidth, `${width}px laser comparison table`).toBeLessThanOrEqual(metrics.clientWidth + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    if (width === 1440) {
      await comparison.screenshot({ path: ".playwright/screenshots/category-pages/laser-comparison-desktop.png" });
    }
  }

  const serverHtml = await (await page.request.get(route)).text();
  expect(serverHtml).toContain("Primary Cutting Application");
  expect(serverHtml).toContain("Specialized tube-processing workflow with reduced manual setup");

  for (const [name, width, height] of [["tablet", 768, 1024], ["mobile", 390, 844]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const responsiveComparison = page.locator("#machine-comparison");
    const responsiveScroller = responsiveComparison.locator(".categoryComparisonMatrixScroller");
    await expect(responsiveScroller).toBeVisible();
    const responsiveMetrics = await responsiveScroller.evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    expect(responsiveMetrics.scrollWidth, `${name} laser comparison table`).toBeGreaterThan(responsiveMetrics.clientWidth);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await responsiveComparison.screenshot({ path: `.playwright/screenshots/category-pages/laser-comparison-${name}.png` });
  }
});

test("shearing navigation, comparison and selection links work", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/products/series/shearing-machines", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("navigation", { name: "Category sections" }).getByRole("link"))
    .toHaveText(["Overview", "Product Range", "Machine Comparison", "Smart Machine Selector", "Core Components", "FAQ", "Industry Applications", "Request a Quote"]);
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.locator("#product-range [data-category-machine-model]")).toHaveText(["QC11K", "QC12Y", "Q11G", "Q11G", "Q11"]);
  await expect(page.getByRole("link", { name: "TALK TO AN ENGINEER", exact: true })).toHaveAttribute("href", "/contact?category=shearing-machines");
  await expect(page.getByRole("link", { name: "GET MACHINE RECOMMENDATION" })).toHaveAttribute("href", "#machine-selector");
  await page.getByRole("link", { name: "GET MACHINE RECOMMENDATION" }).click();
  await expect(page.locator("#machine-selector")).toBeInViewport();
  await expect(page.locator("#engineering, #selection-guide")).toHaveCount(0);

  const stickyNavigation = page.locator("[data-category-sticky-navigation]");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.65));
  await expect.poll(async () => Math.round((await stickyNavigation.boundingBox())?.y ?? -1)).toBe(72);
});

test("shearing selector follows comparison and returns the supplied-data match", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/products/series/shearing-machines", { waitUntil: "domcontentloaded" });

  const order = await page.locator("#machine-comparison, #machine-selector").evaluateAll((elements) =>
    elements.map((element) => element.id),
  );
  expect(order).toEqual(["machine-comparison", "machine-selector"]);
  await expect(page.getByRole("heading", { name: "Find the Right Shearing Machine for Your Production" })).toBeVisible();
  await expect(page.getByLabel("Required Cutting Length")).toHaveValue("2500");

  await page.getByRole("button", { name: "FIND MY MACHINE" }).click();
  const dialog = page.getByRole("dialog", { name: "YOUR MACHINE MATCHES" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/QC12Y-6X2500/)).toBeVisible();
  await expect(dialog.getByText(/QC11K-6X2500/)).toBeVisible();
  await expect(dialog.getByRole("link", { name: "VIEW MACHINE" })).toHaveAttribute("href", "/products/hydraulic-swing-beam-shear");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("shearing FAQ follows the selector and supports search, accordion and CTA links", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.context().addCookies([{ name: "zyron_analytics_consent", value: "rejected", domain: "127.0.0.1", path: "/" }]);
  await page.goto("/products/series/shearing-machines", { waitUntil: "domcontentloaded" });
  const serverHtml = await (await page.request.get("/products/series/shearing-machines")).text();
  expect(serverHtml).toContain("What information is required to get a shearing machine quotation?");
  expect(serverHtml).toContain("provide the material grade, maximum cutting thickness, maximum cutting length");
  expect(serverHtml).not.toContain("authoritative model record");

  const order = await page.locator("#machine-selector, #core-components, #faq, #industry-applications").evaluateAll((elements) => elements.map((element) => element.id));
  expect(order).toEqual(["machine-selector", "core-components", "faq", "industry-applications"]);
  const faq = page.locator("#faq");
  await expect(faq.getByRole("heading", { level: 3, name: /Machine Fundamentals/ })).toBeVisible();
  await expect(faq.getByRole("heading", { level: 4 })).toHaveCount(5);
  await expect(faq.locator("[data-faq-answer]")).toHaveCount(30);
  await expect(faq).not.toContainText("authoritative model record");
  await faq.getByRole("button", { name: /Machine Selection/ }).click();
  await expect(faq.getByRole("heading", { level: 3, name: /Machine Selection/ })).toBeVisible();
  await expect(faq.getByRole("heading", { level: 4 })).toHaveCount(5);
  await faq.getByRole("button", { name: /Machine Fundamentals/ }).click();
  await page.evaluate(() => window.scrollTo(0, Math.max(0, (document.getElementById("faq")?.offsetTop ?? 0) - 72)));
  await page.screenshot({ path: ".playwright/screenshots/category-pages/shearing-faq-desktop.png" });
  await faq.getByPlaceholder("Search technical questions...").fill("QC11K-6×3200");
  await expect(faq.getByText("1 question")).toBeVisible();
  await expect(faq.getByRole("button", { name: "How thick can a 6 mm hydraulic shearing machine cut?" })).toBeVisible();
  await faq.getByRole("button", { name: "How thick can a 6 mm hydraulic shearing machine cut?" }).click();
  await expect(faq.getByText(/6 mm mild steel at 450 MPa/)).toBeVisible();
  await expect(faq.getByRole("link", { name: /Talk to an Engineer/ })).toHaveAttribute("href", "/contact?category=shearing-machines");
  await expect(faq.getByRole("link", { name: /Find Your Machine/ })).toHaveAttribute("href", "#machine-selector");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "domcontentloaded" });
  const mobileFaq = page.locator("#faq");
  await expect(mobileFaq).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, Math.max(0, (document.getElementById("faq")?.offsetTop ?? 0) - 72)));
  await page.screenshot({ path: ".playwright/screenshots/category-pages/shearing-faq-mobile.png" });
});

test("category builder saves a private duplicated module, publishes it, and restores history", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("管理员邮箱").fill(adminEmail);
  await page.getByLabel("密码").fill(adminPassword);
  await page.getByRole("button", { name: "登录 ZYRON CMS" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto(`/admin/category-pages/${shearingCategoryId}`);
  await expect(page.getByRole("heading", { name: /Shearing Machine Series Category Page/ })).toBeVisible();
  await page.getByRole("button", { name: "手机预览" }).click();
  await expect(page.getByTestId("page-canvas")).toHaveAttribute("data-device", "mobile");
  const initialLayerCount = await page.getByTestId("page-layer").count();
  await page.getByRole("button", { name: "选择 设备概览" }).click();
  await page.getByLabel("模块标题").first().fill("E2E Draft Category Overview");
  await page.getByRole("button", { name: "复制当前组件" }).click();
  await expect(page.getByTestId("page-layer")).toHaveCount(initialLayerCount + 1);
  await page.getByRole("button", { name: "下移 设备概览" }).last().click();
  await page.getByRole("button", { name: "保存草稿" }).click();
  await expect(page.getByText(/草稿已保存|已自动保存/)).toBeVisible();

  await page.goto("/products/series/shearing-machines");
  await expect(page.getByText("E2E Draft Category Overview", { exact: true })).toHaveCount(0);
  await page.goto(`/admin/pages/${shearingPageId}/preview`);
  await expect(page.getByText("E2E Draft Category Overview", { exact: true })).toHaveCount(2);

  await page.goto(`/admin/category-pages/${shearingCategoryId}`);
  await page.getByRole("button", { name: "发布", exact: true }).click();
  await expect(page.getByText("已发布到前台")).toBeVisible();
  await page.goto("/products/series/shearing-machines");
  await expect(page.getByText("E2E Draft Category Overview", { exact: true })).toHaveCount(2);

  await page.goto(`/admin/category-pages/${shearingCategoryId}`);
  await page.getByRole("button", { name: "历史" }).click();
  await page.getByRole("article").filter({ hasText: "v1" }).getByRole("button", { name: "恢复为草稿" }).click();
  await expect(page.getByText(/已恢复 v1 为新草稿/)).toBeVisible();
  await page.getByRole("button", { name: "发布", exact: true }).click();
  await expect(page.getByText("已发布到前台")).toBeVisible();
  await page.goto("/products/series/shearing-machines");
  await expect(page.getByText("E2E Draft Category Overview", { exact: true })).toHaveCount(0);
});
