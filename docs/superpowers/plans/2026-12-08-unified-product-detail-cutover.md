# Unified Product Detail Cutover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the CMS-managed unified product detail template the only public product-page renderer after lossless migration of existing catalogue content.

**Architecture:** The migration converts existing database modules into one `PRODUCT_DETAIL_PAGE` document and publishes only documents whose eight final sections contain usable data. The public route resolves the published unified document directly and no longer serves specialized or standard legacy templates. Existing database records remain as a rollback source but are not read by the public route.

**Tech Stack:** Next.js, React, TypeScript, Prisma, Vitest, Vercel.

**Spec:** User request in this chat on 2026-12-08.

## Global Constraints

- Preserve existing product URLs and verified product data.
- Do not invent technical specifications or material capacities.
- Use the eight-section unified product template and current CMS editor.
- Keep database source records for rollback; remove them from public rendering.
- Publish only valid unified documents.

## Review Focus

- A complete imported catalogue must migrate all products to publishable unified documents.
- Empty placeholder data must remain blocked from publication.
- A product without a published unified document must return not found instead of rendering an old template.
- Metadata must come from the unified document.
- Existing CMS-authored unified pages must be preserved by repeated migration runs.

---

### Task 1: Content-based migration readiness

**Files:**
- Modify: `lib/product-detail/migration.ts`
- Modify: `tests/integration/product-detail/migration-publication.test.ts`
- Test: `tests/unit/product-detail/migration.test.ts`

**Interfaces:**
- Consumes: `ProductDetailMigrationSource` database modules and imported legacy fields.
- Produces: `createProductDetailDraft(source)` with `migrationStatus: "ready"` only when every final section has usable content.

- [ ] Write failing tests proving the complete imported catalogue is entirely ready and published while an actually incomplete product stays draft.
- [ ] Run the targeted tests and confirm the completeness assertion fails.
- [ ] Replace exact source-module presence checks with validation of the final migrated section content.
- [ ] Run targeted tests and confirm they pass.

### Task 2: Unified-only public rendering

**Files:**
- Modify: `app/(site)/products/[id]/page.tsx`
- Create: `lib/product-detail/public-product-page.ts`
- Create: `tests/unit/product-detail/public-product-page.test.ts`

**Interfaces:**
- Consumes: published product identity plus published `product-{slug}` page document.
- Produces: a resolver that returns valid unified content or `null`; the route renders only the unified template.

- [ ] Write failing tests proving legacy and invalid documents cannot be selected for public product rendering.
- [ ] Run the targeted tests and confirm failure.
- [ ] Add the resolver and simplify the route to unified CMS rendering and metadata only.
- [ ] Run targeted tests and confirm they pass.

### Task 3: Production cutover verification

**Files:**
- Modify: `scripts/migrate-unified-product-detail-pages.ts`
- Modify: `tests/integration/product-detail/migration-publication.test.ts`

**Interfaces:**
- Consumes: production migration gate and all published database products.
- Produces: idempotent creation/update/publication report with every verified catalogue product published.

- [ ] Add report assertions for complete catalogue publication and idempotent preservation.
- [ ] Run integration tests against the guarded test database.
- [ ] Run typecheck, lint, unit tests and production build.
- [ ] Commit only scoped files, push to `main`, and verify the production deployment and representative product URLs.
