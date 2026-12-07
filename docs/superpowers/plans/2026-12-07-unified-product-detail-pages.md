# Unified Product Detail Pages Implementation Plan

**Spec:** `docs/superpowers/specs/2026-12-07-unified-product-detail-pages-design.md`

## Global constraints

- Preserve every current `/products/[slug]` URL and keep legacy rendering as the fallback.
- Never invent technical values, material capabilities or options.
- Reuse SitePage versions, media library, RBAC, SEO and inquiry services.
- Use TDD for each task and do not publish or push.

## Task 1: Typed document contract and migration mapper

**Files:** `lib/product-detail/schema.ts`, `lib/product-detail/migration.ts`, `tests/unit/product-detail/schema.test.ts`, `tests/unit/product-detail/migration.test.ts`

Write failing tests for the fixed anchors, strict validation, product-specific mapping, technical-value preservation and idempotency decisions. Implement the schema, defaults and pure migration mapper.

## Task 2: Unified responsive frontend

**Files:** `components/product-detail/*`, `tests/unit/product-detail/template.test.tsx`

Write failing semantic/rendering tests. Implement hero, sticky navigation, eight sections, accessible table/gallery/cards, inquiry form integration and JSON-LD.

## Task 3: Page Builder registration and Chinese editor

**Files:** `lib/page-builder/schema.ts`, `lib/page-builder/registry.ts`, `components/admin/product-detail/ProductDetailPageEditor.tsx`, `components/admin/pages/PageBuilder.tsx`, `components/page-builder/renderers.tsx`, tests under `tests/unit/admin/`

Write failing registry/editor tests. Register the component, provide structured Chinese editing for all nested content including table rows/columns and media, and retain existing draft/preview/publish/history behavior.

## Task 4: Product route, metadata and publish guard

**Files:** `app/(site)/products/[id]/page.tsx`, `lib/services/page-service.ts`, route/service tests

Write failing tests for unified-document selection, SEO overlay and needs-review publish rejection. Make the public product route use the unified template only for a valid published document; otherwise preserve the existing page.

## Task 5: Idempotent database migration and admin entry points

**Files:** `scripts/migrate-unified-product-detail-pages.ts`, `package.json`, `app/admin/products/[id]/page.tsx`, `components/admin/products/ProductTable.tsx`, migration tests

Write failing dry-run/idempotency tests. Add an authenticated Product Page Builder path/link, generate per-product drafts without overwriting manually edited unified pages, preserve legacy snapshots and output a completeness report.

## Task 6: Verification and audit

Run targeted unit tests, all unit tests, typecheck, lint and production build. Run migration in dry-run mode against available configured data. Record product counts, review-needed slugs, environment requirements and any external-data blocker. Perform a fresh whole-branch review and address important findings with RED→GREEN tests.

## Review focus

- published fallback behavior and no accidental blank pages;
- strict eight-anchor contract and sticky navigation offsets;
- inquiry product/source attribution;
- technical table values and units preserved byte-for-byte;
- media URL validation/reference tracking;
- draft/publish/rollback authorization and needs-review guard;
- no hydration-only SEO content;
- 375px overflow and wide-table containment.
