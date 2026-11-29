# Products Applications Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and integrate the editable Products-page Applications showcase from the supplied reference and six supplied images.

**Architecture:** A dedicated `PRODUCT_APPLICATIONS` Page Builder node owns a typed configuration document persisted through the existing SitePage draft/publish system. A server-rendered frontend component consumes the published configuration, while a specialized editor controls content, media, ordering, appearance, and publication through the current CMS.

**Tech Stack:** Next.js App Router, React, TypeScript, CSS Modules, Zod, Prisma-backed PageService, Vitest/Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-29-products-applications-design.md`

## Global Constraints

- Do not change the existing Products modules, homepage, navigation, or footer presentation.
- Public-facing copy in the new module must be English only.
- Use only the six supplied application images and existing project assets.
- Persist drafts and publications through the existing SitePage and PageService workflow; do not use localStorage or create a duplicate product database.
- Keep cards fully clickable, accessible, responsive, and free of invalid default links.
- Show a browser-rendered screenshot before production deployment.

## Review Focus

- Invalid, empty, or unsafe card URLs must be rejected while valid anchors, site-relative paths, and HTTPS links remain accepted.
- Draft or disabled cards must not leak onto the public page.
- Card add/delete/reorder operations must maintain unique stable IDs and sequential order.
- One-card and twelve-card configurations must remain schema-valid and responsive.
- Long English titles/descriptions and non-default image focal positions must not overlap the action controls.

---

### Task 1: Typed configuration and imported assets

**Files:**
- Create: `lib/product-applications/config.ts`
- Create: `tests/unit/product-applications/config.test.ts`
- Create: `public/products/applications/*.webp`

**Interfaces:**
- Produces: `productApplicationsContentSchema`, `DEFAULT_PRODUCT_APPLICATIONS_CONTENT`, `normalizeProductApplicationsContent`, `ensureProductApplicationsNode`.

- [ ] Write failing schema/default/normalization/node-injection tests, including URL safety, status filtering data, unique IDs, min/max cards, and stable reorder behavior.
- [ ] Run the focused test and verify the expected missing-module failure.
- [ ] Implement the minimal typed configuration and import optimized WebP assets from the supplied PNG files.
- [ ] Run the focused test and verify it passes.

### Task 2: Frontend Applications showcase

**Files:**
- Create: `components/products/ProductApplications.tsx`
- Create: `components/products/ProductApplications.module.css`
- Create: `tests/unit/product-applications/ProductApplications.test.tsx`

**Interfaces:**
- Consumes: `ProductApplicationsContent` from Task 1.
- Produces: `ProductApplications({ content })`.

- [ ] Write failing rendering tests for English copy, heading hierarchy, six published cards, hidden draft/disabled cards, whole-card links, CSS variables, and empty-state omission.
- [ ] Run the focused test and verify component-not-found failure.
- [ ] Implement the responsive, accessible 3x2 showcase and CTA using Next Image, CSS Modules, and existing icon dependencies.
- [ ] Run the focused test and verify it passes.

### Task 3: CMS editor and direct admin entry

**Files:**
- Create: `components/admin/pages/ProductApplicationsEditor.tsx`
- Create: `tests/unit/product-applications/ProductApplicationsEditor.test.tsx`
- Create: `app/admin/applications/page.tsx`
- Modify: `components/admin/pages/PageBuilder.tsx`
- Modify: `components/admin/AdminSidebar.tsx`
- Modify: `app/admin/pages/[id]/edit/page.tsx`

**Interfaces:**
- Consumes: Task 1 schema/defaults.
- Produces: specialized editor for copy, media, cards, appearance, ordering, reset, preview, and direct `/admin/applications` navigation.

- [ ] Write failing editor tests for text updates, media selection, add/duplicate/delete, reorder, visibility/status, reset, and stable unique IDs.
- [ ] Run the focused test and verify expected missing-editor failure.
- [ ] Implement the specialized editor and connect it to PageBuilder.
- [ ] Add initial-node selection support and the permission-protected Applications admin shortcut.
- [ ] Run focused editor and admin navigation tests and verify they pass.

### Task 4: Page-builder and Products-page integration

**Files:**
- Modify: `lib/page-builder/schema.ts`
- Modify: `lib/page-builder/registry.ts`
- Modify: `components/page-builder/renderers.tsx`
- Modify: `app/(site)/products/page.tsx`
- Modify: `scripts/publish-products-explorer.ts`
- Create: `tests/unit/product-applications/page-integration.test.tsx`
- Modify: `tests/unit/scripts/publish-products-explorer.test.ts`

**Interfaces:**
- Consumes: Task 1 configuration and Task 2 frontend component.
- Produces: validated Page Builder node, fallback rendering after Featured Machines, and idempotent publish preservation.

- [ ] Write failing registry, renderer, Products-page placement, and publish-script preservation tests.
- [ ] Run focused integration tests and verify expected failures.
- [ ] Register and render `PRODUCT_APPLICATIONS`, inject it into Products drafts, place it after Featured Machines, and preserve customized published content.
- [ ] Run focused integration tests and verify they pass.

### Task 5: Visual QA, responsive verification, and deployment handoff

**Files:**
- Create: `design-qa.md`
- Create: `.superpowers/sdd/2026-11-29-products-applications/*` (ignored execution evidence)

**Interfaces:**
- Consumes: completed Tasks 1–4.
- Produces: browser screenshot, interaction evidence, passing design QA, verification results, and deployment-ready commit.

- [ ] Run the focused tests, then the complete test suite, lint, type check, and production build; inspect every result.
- [ ] Start the local site, capture desktop/tablet/mobile views, test whole-card navigation and admin editing, and check browser console errors.
- [ ] Compare the reference and implementation at matching dimensions, fix all P0/P1/P2 differences, and record `final result: passed` in `design-qa.md`.
- [ ] Present the final desktop screenshot to the user before production deployment.
- [ ] After the screenshot handoff, follow the repository release workflow, deploy, and verify the live Products page and backend entry.
