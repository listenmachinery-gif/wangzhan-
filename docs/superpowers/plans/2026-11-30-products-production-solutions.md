# Products Complete Production Solutions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the editable Complete Production Solutions carousel after Applications on `/products` using the six supplied unannotated production-line images and independent responsive callouts.

**Architecture:** A dedicated `PRODUCT_PRODUCTION_SOLUTIONS` node stores validated module, solution, and annotation data in the existing SitePage draft/publish JSON. A client carousel renders published solutions and a specialized Page Builder editor manages images, copy, ordering, styling, and percentage-based draggable callouts.

**Tech Stack:** Next.js App Router, React 19, TypeScript, CSS Modules, Next Image, Zod, Prisma-backed PageService, Vitest, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-products-production-solutions-design.md`

## Global Constraints

- Do not modify the visual behavior or content of existing Products modules, homepage, navigation, or footer.
- Use only the six supplied 1920 × 682 unannotated images in the public module; annotated images are positioning references only.
- Keep public-facing content English-only while preserving required bilingual CMS fields.
- Persist through the current SitePage/PageService draft and publish workflow; do not add localStorage or a duplicate content database.
- Keep every coordinate relative from 0–100 and preserve the full uncropped image at every breakpoint.
- Match the Applications module's default 14px eyebrow, 60px title, and 21px supporting text.
- Show desktop and mobile screenshots before deployment.

## Review Focus

- A slide with draft/disabled status must not become active or leave navigation pointing to a missing panel.
- Autoplay must stop while hovered/focused and must not leak timers after unmount or when disabled.
- Duplicate solution or annotation IDs and out-of-range coordinates must fail validation instead of creating broken drag targets.
- Ten laser-cutting annotations must remain readable on desktop while mobile swaps them for the horizontal process list.
- Reordering, deleting, or duplicating solutions and markers must preserve unique stable IDs, sequential order, and valid active fallback behavior.

---

### Task 1: Typed content model and optimized source assets

**Files:**
- Create: `lib/production-solutions/config.ts`
- Create: `tests/unit/production-solutions/config.test.ts`
- Create: `public/products/production-solutions/*.webp`

**Interfaces:**
- Produces: `productionSolutionsContentSchema`, `DEFAULT_PRODUCTION_SOLUTIONS_CONTENT`, `normalizeProductionSolutionsContent`, `ensureProductionSolutionsNode`, and exported solution/annotation types.

- [ ] Write failing tests for the six defaults, exact annotation counts/order, safe media/link rules, bilingual fields, unique IDs, coordinate ranges, normalization, and idempotent node injection.
- [ ] Run the focused config test and verify the expected missing-module failure.
- [ ] Implement the schemas/defaults and import the six supplied raw PNGs as dimension-preserving WebP assets.
- [ ] Run the focused config test and verify it passes.

### Task 2: Accessible responsive production-solutions carousel

**Files:**
- Create: `components/products/ProductionSolutions.tsx`
- Create: `components/products/ProductionSolutions.module.css`
- Create: `tests/unit/production-solutions/ProductionSolutions.test.tsx`

**Interfaces:**
- Consumes: `ProductionSolutionsContent` from Task 1.
- Produces: `ProductionSolutions({ content })` with tabs, panels, annotations, navigation, autoplay pause, keyboard and pointer-swipe behavior.

- [ ] Write failing tests for default slide, published filtering, tabs, arrow/keyboard switching, synchronized title/description/annotations, English-only public copy, and empty-state omission.
- [ ] Run the focused component test and verify the expected missing-component failure.
- [ ] Implement the carousel, SVG connector layer, HTML labels, mobile process list, responsive styles, focus states, and reduced-motion handling.
- [ ] Run the focused component test and verify it passes.

### Task 3: Visual annotation CMS editor

**Files:**
- Create: `components/admin/pages/ProductionSolutionsEditor.tsx`
- Create: `tests/unit/production-solutions/ProductionSolutionsEditor.test.tsx`

**Interfaces:**
- Consumes: Task 1 schema/defaults and `MediaAssetPicker`.
- Produces: editor for global settings, solutions, media, bilingual content, order/status, annotations, percentage fields, label/target dragging, duplication, deletion, and reset.

- [ ] Write failing editor tests for global copy/appearance updates, image selection, solution and marker lifecycle, coordinate editing, reset, and unique IDs.
- [ ] Run the focused editor test and verify the expected missing-editor failure.
- [ ] Implement the editor and its accessible visual annotation canvas.
- [ ] Run the focused editor test and verify it passes.

### Task 4: Page Builder, Products page, admin, and publisher integration

**Files:**
- Modify: `lib/page-builder/schema.ts`
- Modify: `lib/page-builder/registry.ts`
- Modify: `components/page-builder/renderers.tsx`
- Modify: `components/admin/pages/PageBuilder.tsx`
- Modify: `app/admin/pages/[id]/edit/page.tsx`
- Create: `app/admin/production-solutions/page.tsx`
- Modify: `components/admin/AdminSidebar.tsx`
- Modify: `app/(site)/products/page.tsx`
- Modify: `scripts/publish-products-explorer.ts`
- Create: `tests/unit/production-solutions/page-integration.test.tsx`
- Modify: `tests/unit/scripts/publish-products-explorer.test.ts`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: validated CMS node, live Page Builder preview, direct admin entry, public placement after Applications, and idempotent publish preservation.

- [ ] Write failing integration tests for registry validation, PageRenderer output, Products-page placement, editor selection, admin shortcut, and publish-script preservation.
- [ ] Run the focused integration tests and verify expected failures.
- [ ] Register the component, connect the specialized editor, inject the default node, render the public module, add the admin shortcut, and preserve custom published content.
- [ ] Run the focused integration tests and verify they pass.

### Task 5: Verification, visual comparison, screenshot handoff, and deployment

**Files:**
- Create: `design-qa.md`
- Create: `.superpowers/sdd/2026-11-30-products-production-solutions/*` (ignored execution evidence)

**Interfaces:**
- Consumes: completed Tasks 1–4.
- Produces: passing automated checks, desktop/mobile interaction proof, design comparison, and deployment-ready commit.

- [ ] Run focused tests, the full unit and integration suites, lint, type checking, production build, and deployment-size audit.
- [ ] Start the local site and test slide tabs, arrows, keyboard navigation, swipe, admin edits, desktop annotations, mobile process list, focus states, and console health.
- [ ] Capture matching desktop/mobile screenshots, compare them with the supplied raw and annotated references, fix all P0/P1/P2 issues, and record `final result: passed` in `design-qa.md`.
- [ ] Present the final screenshots to the user before production deployment.
- [ ] After screenshot approval, follow the repository release workflow and verify the live public module and admin entry.
