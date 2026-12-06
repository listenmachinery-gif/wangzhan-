# Shearing Core Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the CMS-managed Core Components blade showcase before FAQ and make the category navigation use the visible module names while remaining sticky.

**Architecture:** Register one new category module type across the shared page schema, renderer, Page Builder and default document. An idempotent publication helper inserts it before FAQ and updates Shearing navigation metadata; a gated publisher writes the result through the existing SitePage versioning system.

**Tech Stack:** Next.js, React, TypeScript, Zod, Tailwind/CSS, Prisma, Vitest, Testing Library, Playwright, Vercel.

**Spec:** `docs/superpowers/specs/2026-12-03-shearing-core-components-design.md`

## Global Constraints

- Preserve every unrelated module, global navigation, footer, route, font and existing page behavior.
- Use exact supplied English copy and brand colors.
- Do not use the full reference screenshot as a page background or use a third-party/generated blade product.
- Reuse the current CMS persistence and publication system; no localStorage and no database migration.
- The production write must be idempotent and approval-gated.

## Review Focus

- Existing published pages missing the new type receive exactly one module immediately before FAQ.
- Re-running the publisher does not duplicate or overwrite administrator-edited Core Components content.
- Hidden/disabled modules do not appear in the generated navigation.
- Sticky navigation does not overlap the 72px global header or disappear while scrolling.
- 390px and 768px layouts have no overlap, image distortion, or horizontal page overflow.

---

### Task 1: Schema, Defaults and Publication Document

**Files:**
- Modify: `lib/page-builder/schema.ts`
- Modify: `lib/category-page/schemas.ts`
- Modify: `lib/category-page/types.ts`
- Modify: `lib/category-page/defaults.ts`
- Create: `lib/category-page/shearing-core-components-document.ts`
- Test: `tests/unit/category-page/shearing-core-components-document.test.ts`
- Modify: `tests/unit/category-page/shearing-series-document.test.ts`
- Modify: `tests/unit/category-page/schemas.test.ts`

**Interfaces:**
- Produces `categoryCoreComponentShowcaseContentSchema`, `CategoryCoreComponentShowcaseContent`, `createShearingCoreComponentsNode()`, and `ensureShearingCoreComponentsModule(document)`.

- [ ] Write failing tests for exact default content, insertion before FAQ, navigation labels, and idempotency.
- [ ] Run the focused tests and confirm the module/type is missing.
- [ ] Add the schema, type, default node, and idempotent document transformer.
- [ ] Run focused tests and confirm they pass.

### Task 2: Frontend and Sticky Navigation

**Files:**
- Create: `components/category-page/CoreComponentShowcase.tsx`
- Modify: `components/category-page/CategoryPageRenderer.tsx`
- Modify: `components/category-page/CategoryInteractive.tsx`
- Modify: `components/category-page/category-page.css`
- Create: `public/products/shearing/core-components/precision-shearing-blades.png`
- Modify: `tests/unit/category-page/rendering.test.tsx`
- Modify: `tests/e2e/category-pages.spec.ts`

**Interfaces:**
- Consumes `CategoryCoreComponentShowcaseContent` and renders semantic HTML inside the existing category renderer.

- [ ] Write failing rendering and navigation tests for H2, image ALT, four selling points, node order, names, sticky offset, and hidden-module filtering.
- [ ] Run tests and confirm the renderer is missing.
- [ ] Crop the supplied blade-only visual and implement responsive rendering plus stable sticky navigation.
- [ ] Run focused tests and confirm they pass.

### Task 3: CMS Editing and Production Publication

**Files:**
- Modify: `components/admin/category-pages/CategoryModuleEditor.tsx`
- Modify: `lib/page-builder/registry.ts`
- Modify: `lib/category-page/admin.ts`
- Create: `lib/deployment/shearing-core-components-publication-gate.ts`
- Create: `scripts/publish-shearing-core-components.ts`
- Modify: `scripts/vercel-build.ts`
- Modify: `package.json`
- Modify: `tests/unit/category-page/admin-builder.test.tsx`
- Create: `tests/unit/deployment/shearing-core-components-publication-gate.test.ts`

**Interfaces:**
- Consumes the schema and document transformer; produces an editable Page Builder module and gated idempotent production writer.

- [ ] Write failing CMS and publication-gate tests.
- [ ] Run tests and confirm the editor/type/gate is absent.
- [ ] Add labels, media fields, reusable module registration, approval gate and publisher.
- [ ] Run focused tests and confirm they pass.

### Task 4: Visual QA and Verification

**Files:**
- Create: `design-qa.md`
- Modify: `tests/e2e/category-pages.spec.ts`

**Interfaces:**
- Consumes the complete rendered module and publication flow.

- [ ] Run all unit tests, typecheck, lint and production build.
- [ ] Capture 1920, 1752, 1440, 1280, 768 and 390 screenshots with the browser test runner.
- [ ] Compare the 1752 capture and source image together; fix all P0/P1/P2 findings and repeat verification.
- [ ] Confirm the sticky navigation remains at 72px after scrolling through the page and all links target real anchors.
- [ ] Commit the verified implementation without touching unrelated `artifacts/` files.
