# Applications Pages and CMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the approved ZYRON Applications public templates, editable CMS, draft/publish workflow, content migration, SEO, sitemap, and first-level Applications navigation without production deployment.

**Architecture:** Add a versioned `ApplicationContentDocument` layer above the normalized Stage 2 taxonomy so imported source records remain immutable while all page copy, images, blocks, FAQs, SEO, layout, and translations are editable. Public routes query published documents and published taxonomy through server-only repositories; admin mutations reuse existing authentication, page permissions, audit logs, media references, serializable transactions, and cache revalidation. Local visual QA may use an explicit server-only source-preview flag, but production routes never fall back to drafts or ship the complete dataset to the client.

**Tech Stack:** Next.js 15 App Router, React 19 Server Components, TypeScript, Tailwind CSS, Prisma 7/PostgreSQL, Zod, Vitest, Testing Library.

**Spec:** `/Users/zhangmingwei/Downloads/ZYRON-Codex-Applications-Master-Prompt.md`

**Approved visual targets:** `/Users/zhangmingwei/.codex/visualizations/2026/11/14/01a1d9f5-6fe8-7d23-861e-24764e9c9ebb/applications-stage1/01-hub.png` through `06-solution.png`.

## Global constraints

- Preserve 22 industries, 392 source product memberships, 389 canonical products, 14 process categories, 1,493 process steps, and 5,231 candidate equipment links.
- Never expose a candidate as a ZYRON product unless it is `VERIFIED` and linked to a canonical catalog Product or ProductModel.
- Use existing real repository assets only; Stage 1 raster mockups remain review references and are never embedded in live pages or copied into `public/`.
- Critical SEO text is server-rendered. Complete JSON remains server-only and all browser queries are paginated/bounded.
- Re-import never overwrites human-edited page documents, publication state, media, SEO, FAQs, translations, or catalog verification.
- No production migration, production write, navigation publication, push, merge, or deployment without a later explicit instruction.

## Task 1: Versioned Applications content schema

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20261206234500_applications_content_documents/migration.sql`
- Test: `tests/unit/applications/content-schema-contract.test.ts`

**Interfaces:**
- Produces `ApplicationContentDocument`, `ApplicationContentVersion`, and `ApplicationEntityType` for Tasks 2–7.
- Reuses `PublicationStatus`, `MediaAsset`, `User`, and `AuditLog` conventions.

- [ ] Write a failing generated-client contract test for document identity, locale/path uniqueness, draft/published content, version history, author relation, and publication fields.
- [ ] Run the test and verify it fails because the models do not exist.
- [ ] Add the minimal Prisma schema and matching non-destructive SQL migration.
- [ ] Run Prisma generate/validate and the contract test; expect pass.
- [ ] Commit: `feat: add applications content documents`

## Task 2: Typed page documents and lossless draft generation

**Files:**
- Create: `lib/applications/content-schema.ts`
- Create: `lib/applications/content-defaults.ts`
- Create: `lib/applications/industry-visuals.ts`
- Test: `tests/unit/applications/content-defaults.test.ts`

**Interfaces:**
- Consumes Stage 2 parsed dataset and real internal assets.
- Produces `parseApplicationContentDocument`, per-template defaults, stable path/entity keys, editable block/FAQ/media/SEO structures, and distinct source-grounded English drafts.

- [ ] Write failing tests for all seven route families, 22 unique industry drafts, 392 membership preservation, 14 process drafts, editable hero/media/sections/FAQ/CTA/SEO fields, internal asset paths, and no unsupported numeric claims.
- [ ] Run tests and verify missing modules fail.
- [ ] Implement strict Zod documents, deterministic default generation, and real-asset mappings without AI placeholders.
- [ ] Run focused tests and TypeScript; expect pass.
- [ ] Commit: `feat: generate editable applications content drafts`

## Task 3: CMS publication service and authenticated APIs

**Files:**
- Create: `lib/services/applications-content-service.ts`
- Create: `lib/http/applications-response.ts`
- Create: `app/api/admin/applications/documents/route.ts`
- Create: `app/api/admin/applications/documents/[id]/route.ts`
- Create: `app/api/admin/applications/documents/[id]/publish/route.ts`
- Create: `app/api/admin/applications/documents/[id]/unpublish/route.ts`
- Create: `app/api/admin/applications/documents/[id]/rollback/route.ts`
- Create: `app/api/admin/applications/taxonomy/route.ts`
- Create: `app/api/admin/applications/equipment/route.ts`
- Test: `tests/unit/applications/content-service.test.ts`

**Interfaces:**
- Consumes typed documents and existing `page.read/write/publish`, CSRF, audit, media, and transaction conventions.
- Produces searchable/paginated admin lists, optimistic draft saves, publish/unpublish/rollback, taxonomy overview, and equipment verification updates.

- [ ] Write failing tests for permissions, optimistic concurrency, media validation, save, publish, unpublish, rollback, audit entries, revalidation, and verified-candidate rules.
- [ ] Run tests and confirm missing service behavior.
- [ ] Implement the service and thin authenticated API routes; mutations require same-origin checks.
- [ ] Run focused tests and lint; expect pass.
- [ ] Commit: `feat: add applications cms publication api`

## Task 4: Server-only public queries and SEO view models

**Files:**
- Create: `lib/applications/public-repository.ts`
- Create: `lib/applications/public-view.ts`
- Create: `lib/applications/structured-data.ts`
- Test: `tests/unit/applications/public-view.test.ts`

**Interfaces:**
- Consumes published content/taxonomy and verified catalog mappings.
- Produces bounded hub, directory, industry, product, process, and solution view models plus breadcrumb structured data and sitemap records.

- [ ] Write failing tests for published-only visibility, pagination, all memberships, ordered process routes, canonical URL separation, verified machine filtering, breadcrumbs, and SEO metadata.
- [ ] Run tests and confirm missing modules fail.
- [ ] Implement server-only repository queries and pure view-model builders; explicitly gated local preview can consume source defaults.
- [ ] Run focused tests and TypeScript; expect pass.
- [ ] Commit: `feat: add applications public data views`

## Task 5: Approved public templates and responsive interaction

**Files:**
- Create: `components/applications/ApplicationsShell.tsx`
- Create: `components/applications/ApplicationHero.tsx`
- Create: `components/applications/ApplicationsHub.tsx`
- Create: `components/applications/IndustryDirectory.tsx`
- Create: `components/applications/IndustryDetail.tsx`
- Create: `components/applications/ProductApplicationDetail.tsx`
- Create: `components/applications/ProcessExplorer.tsx`
- Create: `components/applications/ProcessDetail.tsx`
- Create: `components/applications/SolutionDetail.tsx`
- Create: `components/applications/ApplicationsSearch.tsx`
- Create: `components/applications/applications.module.css`
- Test: `tests/unit/applications/public-components.test.tsx`

**Interfaces:**
- Consumes Task 4 serializable view models only.
- Produces the approved Swiss-industrial templates with accessible search/filter, cards, process routes, verified/candidate distinctions, breadcrumbs, CTAs, and mobile layouts.

- [ ] Write failing component tests for headings, links, filtering, process ordering, candidate disclaimers, semantic landmarks, and keyboard-accessible controls.
- [ ] Run tests and confirm missing components fail.
- [ ] Implement all templates using existing real images and icons, with no review screenshot embedded.
- [ ] Run component tests, accessibility-oriented assertions, and lint; expect pass.
- [ ] Commit: `feat: build applications public templates`

## Task 6: Public routes, metadata, sitemap, and navigation migration

**Files:**
- Create: `app/(site)/applications/page.tsx`
- Create: `app/(site)/applications/industries/page.tsx`
- Create: `app/(site)/applications/industries/[slug]/page.tsx`
- Create: `app/(site)/applications/products/[slug]/page.tsx`
- Create: `app/(site)/applications/processes/page.tsx`
- Create: `app/(site)/applications/processes/[slug]/page.tsx`
- Create: `app/(site)/solutions/[slug]/page.tsx`
- Modify: `app/sitemap.ts`
- Modify: `lib/navigation/default-navigation.ts`
- Create: `scripts/migrate-applications-navigation.ts`
- Test: `tests/unit/applications/routes-and-navigation.test.ts`

**Interfaces:**
- Consumes Task 4 repositories and Task 5 templates.
- Produces SSR routes, unique metadata/canonicals, dynamic sitemap entries, and a gated migration replacing SHOWCASE with one first-level Applications link and no dropdown.

- [ ] Write failing tests for route/path coverage, metadata rules, sitemap records, and exact navigation migration behavior.
- [ ] Run tests and verify missing behavior.
- [ ] Implement routes, metadata, sitemap integration, default navigation, and idempotent gated navigation migration script.
- [ ] Run focused tests and TypeScript; expect pass.
- [ ] Commit: `feat: add applications routes seo and navigation`

## Task 7: Applications administration workspace and editor

**Files:**
- Modify: `app/admin/applications/page.tsx`
- Create: `app/admin/applications/content/[id]/page.tsx`
- Create: `components/admin/applications/ApplicationsWorkspace.tsx`
- Create: `components/admin/applications/ApplicationContentEditor.tsx`
- Create: `components/admin/applications/ApplicationTaxonomyPanel.tsx`
- Create: `components/admin/applications/EquipmentVerificationPanel.tsx`
- Create: `components/admin/applications/ApplicationsImportPanel.tsx`
- Modify: `components/admin/AdminSidebar.tsx`
- Test: `tests/unit/applications/admin-components.test.tsx`

**Interfaces:**
- Consumes Task 3 APIs.
- Produces Chinese admin UI for search/filter/pagination, full copy/image/SEO/FAQ/section editing, media selection, block visibility/order/layout, draft preview, publish/unpublish/rollback, import reconciliation, and equipment verification.

- [ ] Write failing tests for admin permissions, document editing, image alt/focal point, section reordering/visibility, FAQ/CTA/SEO changes, save/publish/rollback controls, equipment verification, and uncapped pagination totals.
- [ ] Run tests and confirm missing components fail.
- [ ] Implement the workspace/editor and add a dedicated Applications navigation item while preserving existing admin modules.
- [ ] Run focused tests and lint; expect pass.
- [ ] Commit: `feat: add applications management workspace`

## Task 8: Idempotent content migration, verification, and design QA

**Files:**
- Create: `scripts/seed-applications-content.ts`
- Create: `scripts/verify-applications-stage3.ts`
- Create: `docs/zyron-cms/applications-stage3-operations.md`
- Create: `design-qa.md`
- Modify: `package.json`
- Test: `tests/unit/applications/stage3-verification.test.ts`

**Interfaces:**
- Consumes all Stage 3 contracts.
- Produces dry-run-first idempotent draft seeding, exact verification, operations documentation, and approved-target visual comparison.

- [ ] Write failing tests for no-loss counts, rerun preservation of human edits, dry-run defaults, no public review images, no unverified catalog claims, and required route/document inventory.
- [ ] Run tests and confirm missing verifier/seed behavior.
- [ ] Implement guarded seed/verify scripts and operations documentation; never run production writes.
- [ ] Run Prisma validation/generation, import/content dry runs, exact verifier, lint, typecheck, full unit suite, and production build.
- [ ] Start local preview with explicit source-preview mode, capture desktop/mobile templates, compare against all six approved mockups, fix P0–P2 issues, and record `final result: passed` or an honest blocker in `design-qa.md`.
- [ ] Commit: `chore: verify applications stage 3 implementation`
