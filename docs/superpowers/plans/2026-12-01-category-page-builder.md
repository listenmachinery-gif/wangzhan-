# ZYRON Category Page Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build one reusable, versioned twelve-module category-page system for the eight existing ZYRON product categories.

**Architecture:** Extend the existing SitePage/PageVersion page-builder platform with category-specific validated nodes, a focused admin entry and a shared public category renderer. Existing product, media, shipping, SEO, permissions and inquiry services remain authoritative.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, Prisma/PostgreSQL, Zod, Vitest, Testing Library and Playwright.

**Spec:** `docs/superpowers/specs/2026-12-01-category-page-builder-design.md`

## Global Constraints

- Preserve the home page, Products index, global header/footer and product detail layouts.
- Preserve existing category URLs and use `#80C900` / `#595E66` brand colors.
- Do not publish invented parameters, certifications, statistics, testimonials or customer records.
- Reuse existing authentication, media, SEO, shipping, inquiry and versioning infrastructure.
- Do not deploy to production without explicit authorization.

## Review Focus

- Missing or malformed category CMS snapshots fall back safely without breaking the public route.
- Duplicate IDs/anchors and unsupported module types cannot corrupt a page.
- Auto-sourced products and shipments never expose drafts or invalid links.
- Hiding/reordering modules updates navigation and structured data consistently.
- Mobile layouts, dialogs, tables and sticky navigation do not create page-level overflow.

---

### Task 1: Category document contracts and defaults

**Files:**
- Create: `lib/category-page/schemas.ts`
- Create: `lib/category-page/defaults.ts`
- Create: `lib/category-page/types.ts`
- Modify: `lib/page-builder/schema.ts`
- Modify: `lib/page-builder/registry.ts`
- Test: `tests/unit/category-page/schemas.test.ts`

**Interfaces:**
- Produces: twelve category node schemas, `CATEGORY_PAGE_COMPONENT_TYPES`, `createDefaultCategoryPageDocument(category, products)` and category content types.

- [ ] Write failing tests for all registered node types, unique default IDs/anchors, category-specific copy and unsafe input rejection.
- [ ] Run the focused tests and confirm they fail because category contracts do not exist.
- [ ] Implement schemas, eight category profiles and default document creation.
- [ ] Register the twelve component types and validate them through `PageService`.
- [ ] Run focused tests and commit the passing task.

### Task 2: Shared public category renderer

**Files:**
- Create: `components/category-page/CategoryPageTemplate.tsx`
- Create: `components/category-page/CategoryPageRenderer.tsx`
- Create: `components/category-page/CategoryInteractive.tsx`
- Create: `components/category-page/category-page.css`
- Create: `lib/category-page/context.ts`
- Modify: `app/(site)/products/series/[id]/page.tsx`
- Modify: `lib/repositories/category-repository.ts`
- Modify: `lib/repositories/page-repository.ts`
- Test: `tests/unit/category-page/rendering.test.tsx`

**Interfaces:**
- Consumes: validated category documents from Task 1.
- Produces: `CategoryPageTemplate`, `CategoryPageRenderer` and `getCategoryPageRenderContext`.

- [ ] Write failing rendering tests for heading hierarchy, product links, dynamic sticky navigation, hidden modules, FAQ HTML and safe empty real-data sections.
- [ ] Confirm focused tests fail against the existing fixed series route.
- [ ] Implement all twelve renderers, interactive controls and reduced-motion/focus behavior.
- [ ] Replace the fixed series JSX with the shared template while retaining route and metadata behavior.
- [ ] Run focused tests and commit the passing task.

### Task 3: SEO and inquiry integration

**Files:**
- Create: `lib/category-page/seo.ts`
- Modify: `components/InquiryForm.tsx`
- Modify: `app/(site)/products/series/[id]/page.tsx`
- Modify: `app/api/inquiry/route.ts`
- Test: `tests/unit/category-page/seo.test.ts`
- Test: `tests/unit/inquiries/routes.test.ts`

**Interfaces:**
- Produces: category BreadcrumbList, CollectionPage/ItemList and FAQPage JSON-LD builders plus category-aware inquiry fields.

- [ ] Write failing tests for one H1, structured-data truthfulness and category/product inquiry context.
- [ ] Confirm the failures are caused by missing category behavior.
- [ ] Implement JSON-LD builders and additive inquiry context fields with server validation.
- [ ] Run focused and existing inquiry tests, then commit.

### Task 4: Focused Category Page Builder administration

**Files:**
- Create: `app/admin/category-pages/page.tsx`
- Create: `app/admin/category-pages/[categoryId]/page.tsx`
- Create: `app/api/admin/category-pages/route.ts`
- Create: `components/admin/category-pages/CategoryPageList.tsx`
- Create: `components/admin/category-pages/CategoryModuleEditor.tsx`
- Modify: `components/admin/pages/PageBuilder.tsx`
- Modify: `components/admin/AdminSidebar.tsx`
- Modify: `components/admin/AdminBreadcrumbs.tsx`
- Test: `tests/unit/category-page/admin-builder.test.tsx`

**Interfaces:**
- Consumes: Task 1 defaults and existing PageService APIs.
- Produces: category list/initializer and a focused three-column editor using the existing page builder.

- [ ] Write failing tests for the admin entry, module-only library, structured fields, single-instance rules and generated unique anchors.
- [ ] Confirm failures before modifying production components.
- [ ] Implement category list, initialization API, route and focused PageBuilder mode.
- [ ] Implement structured editors for copy, cards, tables, media, links and responsive settings without raw JSON.
- [ ] Run focused tests and commit.

### Task 5: Draft, publish, rollback and data isolation

**Files:**
- Modify: `lib/services/page-service.ts`
- Modify: `components/admin/pages/PageBuilder.tsx`
- Test: `tests/integration/category-page/publishing.test.ts`

**Interfaces:**
- Consumes: existing `PageService.saveDraft`, `publish`, `versions` and `rollback`.
- Produces: category-specific validation and revalidation guarantees.

- [ ] Write integration tests proving draft/published separation, rollback, permissions, media references and isolation between two categories.
- [ ] Confirm the tests expose any missing category validation or cache paths.
- [ ] Add only the category-specific service behavior required by the tests.
- [ ] Run focused integration tests and commit.

### Task 6: Initialization and real-data adapters

**Files:**
- Create: `scripts/seed-category-page-drafts.ts`
- Modify: `package.json`
- Test: `tests/unit/scripts/seed-category-pages.test.ts`

**Interfaces:**
- Produces: idempotent draft initialization for the eight existing categories without publishing unconfirmed content.

- [ ] Write a failing idempotency test with existing products and existing category pages.
- [ ] Confirm the script would currently duplicate or cannot create category pages.
- [ ] Implement dry-run/apply modes and preserve existing documents.
- [ ] Run focused tests and commit.

### Task 7: Responsive and interaction browser verification

**Files:**
- Create: `tests/e2e/category-pages.spec.ts`
- Create: `design-qa.md`
- Modify: category components as required by captured defects.

**Interfaces:**
- Verifies: 1920, 1440, 1280, 768 and 390 layouts, sticky navigation, tabs, modal, FAQ, quote scrolling and admin preview.

- [ ] Add browser tests for eight public routes and the authenticated builder flow.
- [ ] Start the local application and capture desktop/tablet/mobile screenshots.
- [ ] Compare the implementation against the verified hierarchy and adjustable baseline in `docs/category-page-reference.md`.
- [ ] Fix all P0/P1/P2 visual and interaction defects and record the final QA result.
- [ ] Commit the passing browser task.

### Task 8: Full regression and handoff

**Files:**
- Modify: documentation only if verification reveals corrected behavior.

**Interfaces:**
- Produces: verified local build and a complete delivery report; no production deployment.

- [ ] Run lint, typecheck, unit tests, integration tests and production build.
- [ ] Run affected public-page smoke checks and ensure home/Products/product-detail snapshots remain unchanged.
- [ ] Run `git diff --check` and inspect the final diff for unrelated changes.
- [ ] Present local preview, eight URLs, admin entry, file list, data-storage explanation, screenshots, missing content and test results.
