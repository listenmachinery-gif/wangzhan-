# ZYRON Site Image Performance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Safely optimize all existing ZYRON website images and add automatic, reversible image derivatives for future CMS uploads.

**Architecture:** A deterministic Sharp pipeline creates immutable WebP derivatives and a manifest while originals remain untouched. Static references switch to verified derivatives; CMS uploads store original and derivative objects linked in Prisma, and the stable media route serves cached derivative bytes with original fallback.

**Tech Stack:** Next.js 15, React 19, TypeScript, Sharp, Prisma/PostgreSQL, S3-compatible object storage, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-09-site-image-performance-design.md`

## Global Constraints

- Never crop, enlarge, recolor, rotate, or alter machine structure, proportions, logos, or transparent edges.
- Preserve all originals and all existing public URLs.
- Do not mutate production database records or remote originals.
- Optimize only when the result is at least 10% smaller and visually conservative.
- Do not deploy production changes.

## Review Focus

- Transparent product images retain non-binary alpha and correct dimensions.
- Animated/special formats bypass optimization without failure.
- Upload rollback removes both original and derivative after database errors.
- Existing media without derivatives continues to render.
- Generated references never point to a missing optimized asset.

---

### Task 1: Reproducible static image audit

**Files:**
- Create: `scripts/image-performance/audit-images.ts`
- Create: `docs/performance/image-audit-before.csv`
- Create: `docs/performance/image-audit-baseline.json`
- Modify: `package.json`
- Test: `tests/unit/image-performance/audit-images.test.ts`

**Interfaces:**
- Produces: `auditImages(options): Promise<ImageAuditReport>` and stable CSV/JSON output.

- [ ] Write failing tests for size threshold, dimensions, alpha detection, role classification, and source-reference discovery.
- [ ] Run the focused test and verify expected failure.
- [ ] Implement the audit module and CLI.
- [ ] Generate the full baseline files.
- [ ] Run the focused test and verify pass.

### Task 2: Static derivative pipeline and manifest

**Files:**
- Create: `lib/media/image-optimization.ts`
- Create: `scripts/image-performance/optimize-public-images.ts`
- Create: `data/generated/image-optimization-manifest.json`
- Create: `docs/performance/image-optimization-results.csv`
- Modify: static image references under `app/`, `components/`, `data/`, and `lib/`
- Test: `tests/unit/image-performance/image-optimization.test.ts`

**Interfaces:**
- Produces: `createOptimizedImageDerivative(input): Promise<OptimizedImageResult | null>`.
- Produces: manifest mapping `originalPath` to `optimizedPath` with measured savings.

- [ ] Write failing tests for alpha preservation, no enlargement, animated bypass, minimum savings, and classification profiles.
- [ ] Run focused tests and verify expected failures.
- [ ] Implement conservative Sharp profiles and deterministic output naming.
- [ ] Generate derivatives and rewrite only exact static storefront references, excluding legacy redirect definitions.
- [ ] Verify every rewritten path exists and every retained original is unchanged.
- [ ] Run focused tests and verify pass.

### Task 3: Next.js delivery policy

**Files:**
- Modify: `next.config.ts`
- Modify: storefront components with incorrect `priority`, `sizes`, or raw `<img>` usage
- Test: `tests/unit/image-performance/next-image-policy.test.ts`

**Interfaces:**
- Consumes: optimized static paths from Task 2.
- Produces: explicit responsive widths, one LCP-priority image per relevant viewport, and compatible WebP/AVIF negotiation.

- [ ] Write failing structural tests for cache TTL, responsive sizes, and non-LCP lazy behavior.
- [ ] Run focused tests and verify failure.
- [ ] Add compatible Next.js image settings and correct material storefront usage without layout changes.
- [ ] Run focused tests and verify pass.

### Task 4: CMS upload derivatives

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20261209_media_derivatives/migration.sql`
- Modify: `lib/services/media-service.ts`
- Modify: `lib/storage/storage-adapter.ts`
- Modify: `lib/storage/s3-storage.ts`
- Modify: `lib/storage/local-test-storage.ts`
- Test: `tests/integration/media/media-service.test.ts`
- Test: `tests/unit/media/storage-adapter-contract.test.ts`

**Interfaces:**
- Produces: `MediaDerivative` records with variant `WEB_OPTIMIZED`.
- Produces: `StorageAdapter.get(key): Promise<StorageGetResult>`.

- [ ] Write failing integration tests for original+derivative creation, unsupported fallback, rollback, and deletion cleanup.
- [ ] Write failing storage contract tests for byte retrieval and content type.
- [ ] Run focused tests and verify expected failures.
- [ ] Add Prisma model and migration without modifying existing rows.
- [ ] Implement storage reads and transactional derivative lifecycle.
- [ ] Run focused and integration tests and verify pass.

### Task 5: Stable cached media delivery

**Files:**
- Modify: `app/api/media/[id]/route.ts`
- Test: `tests/unit/media/media-route.test.ts`

**Interfaces:**
- Consumes: `StorageAdapter.get` and optional `WEB_OPTIMIZED` derivative.
- Produces: stable cacheable media bytes with derivative-first/original fallback.

- [ ] Write failing route tests for derivative preference, original fallback, MIME, cache headers, and missing assets.
- [ ] Run focused tests and verify expected failures.
- [ ] Implement the route without signed-URL exposure or production record mutation.
- [ ] Run focused tests and verify pass.

### Task 6: Visual, performance, and release verification

**Files:**
- Create: `docs/performance/image-optimization-report.md`
- Modify: `design-qa.md`

**Interfaces:**
- Consumes: audit baseline, optimization manifest, and built application.
- Produces: final before/after byte totals, savings by class, visual QA, performance comparison, and unresolved remote-storage limits.

- [ ] Run static reference and image metadata validation.
- [ ] Inspect representative opaque and transparent assets on light/dark backgrounds.
- [ ] Run homepage and product-detail responsive screenshots and layout-overflow checks.
- [ ] Run Lighthouse or equivalent baseline/local measurements where available.
- [ ] Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, and `git diff --check`.
- [ ] Record all results and limitations without deploying.

