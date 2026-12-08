# Hydraulic Guillotine Product Detail Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the screenshot-matched, CMS-editable hydraulic guillotine product detail page and publish it to production.

**Architecture:** A slug-specific server-rendered component consumes the existing unified page schema. A deterministic content upgrade seeds the supplied copy and existing assets, and an explicit publisher updates the managed page without build-time writes.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Zod, Vitest, Prisma, Vercel.

**Spec:** `docs/superpowers/specs/2026-12-08-hydraulic-guillotine-detail-redesign.md`

## Global Constraints

- Preserve the eight existing anchor IDs and their order.
- Do not alter other product detail pages.
- Do not fabricate or delete verified technical specifications.
- All displayed copy and media must remain editable through the existing authenticated page builder.
- Brand colors remain `#80C900` and `#595E66`.

## Review Focus

- Existing stored pages missing material images must still parse and render.
- CMS `/api/media/` images must render correctly in every specialized module.
- Empty optional media must not create broken Next Image elements.
- Mobile layouts must not create horizontal page overflow; only the table may scroll horizontally.
- Re-running the explicit publisher must create a normal managed revision rather than duplicate the page.

---

### Task 1: CMS schema and editor media support

**Files:**
- Modify: `lib/product-detail/schema.ts`
- Modify: `components/admin/product-detail/ProductDetailPageEditor.tsx`
- Test: `tests/product-detail/hydraulic-guillotine-content.test.ts`

**Interfaces:**
- Produces: optional `image` and `imageAlt` fields on material entries.

- [ ] Write a failing schema test for missing and present material media.
- [ ] Add backward-compatible material media defaults.
- [ ] Add material media controls to the existing editor.
- [ ] Run the focused test and type check.

### Task 2: Hydraulic guillotine content upgrade

**Files:**
- Create: `lib/product-detail/hydraulic-guillotine-content.ts`
- Test: `tests/product-detail/hydraulic-guillotine-content.test.ts`

**Interfaces:**
- Produces: `upgradeHydraulicGuillotineProductDetailContent(content): ProductDetailPageContent`.

- [ ] Write failing assertions for hero, module order, 6/7/6/8/6 item counts, media paths, and preserved technical rows.
- [ ] Implement the deterministic upgrade using the approved English copy and existing assets.
- [ ] Run the focused test.

### Task 3: Specialized responsive renderer

**Files:**
- Create: `components/product-detail/HydraulicGuillotineProductDetailPage.tsx`
- Modify: `components/product-detail/ProductDetailPageTemplate.tsx`
- Test: `tests/product-detail/hydraulic-guillotine-rendering.test.tsx`

**Interfaces:**
- Consumes: upgraded `ProductDetailPageContent`.
- Produces: screenshot-matched SSR markup for only the hydraulic guillotine slug.

- [ ] Write failing rendering assertions for all anchors and CMS content.
- [ ] Build the hero and eight responsive modules using source assets and the icon library.
- [ ] Route only the target slug to the specialized renderer.
- [ ] Run rendering tests and check keyboard/anchor behavior.

### Task 4: Explicit managed-page publisher

**Files:**
- Create: `scripts/publish-hydraulic-guillotine-product-detail.ts`
- Modify: `package.json`
- Test: `tests/product-detail/hydraulic-guillotine-publisher.test.ts`

**Interfaces:**
- Consumes: existing managed page and upgrade function.
- Produces: a saved and published revision only when invoked with `--apply`.

- [ ] Write a failing dry-run/apply behavior test.
- [ ] Implement the explicit publisher with existing page service and authentication conventions.
- [ ] Verify dry-run performs no writes.

### Task 5: Verification and production release

**Files:**
- Create: `design-qa.md`

- [ ] Run focused tests, full type checking, lint, and production build.
- [ ] Render desktop and mobile locally; compare against all nine references and resolve P0-P2 issues.
- [ ] Record `final result: passed` in `design-qa.md`.
- [ ] Commit only task files, push `HEAD:main`, wait for Vercel Ready, run the explicit production publisher, and verify the public URL and CMS editor.
