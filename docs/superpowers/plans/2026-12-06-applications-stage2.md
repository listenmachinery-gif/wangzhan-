# Applications Data Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the non-public STAGE 2 data foundation for ZYRON Applications: complete source preservation, canonical relationships, safe idempotent imports, integrity reports, and an implementable CMS architecture.

**Architecture:** Keep the complete owner dataset in a server-only Prisma data directory. Import immutable source fields into dedicated Applications tables while keeping editorial fields and verification decisions separate, so later imports can update provenance without overwriting manual CMS work. Reuse the existing Product, ProductModel, MediaAsset, SitePage, PageVersion, AuditLog, authentication, and publication patterns rather than creating a second website platform.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Prisma 7, PostgreSQL, Zod, Vitest.

**Spec:** `/Users/zhangmingwei/Downloads/ZYRON-Codex-Applications-Master-Prompt.md`

## Global Constraints

- Preserve exactly 22 supplied industry rows, all 392 supplied product-application rows, all 14 process codes, all 1,493 process steps, and all 5,231 equipment-candidate links.
- Preserve source rows even when canonical product names match; canonical products use memberships so no source association is deleted.
- Complete JSON stays server-side and is never copied into `/public` or a client bundle.
- Re-imports update source snapshots and provenance only; they never overwrite editorial fields or verification decisions edited by administrators.
- Candidate equipment is not publicly identified as a ZYRON sold model until a verified canonical Product or ProductModel link exists.
- No public Applications pages, navigation changes, production migration, deployment, or data write is part of STAGE 2.
- Records are archived/restored rather than hard-deleted once referenced.

## Review Focus

- A second import of the same dataset must be idempotent and must not change manual editorial or equipment-verification fields.
- Duplicate product labels across industries must produce one canonical product plus all source memberships and industry-specific process routes.
- Missing, duplicate, or unknown industry/product/process/step/link IDs must fail validation before any database write.
- Unverified candidate equipment must remain non-public even when its source text says `is_zyron_product: unverified` or contains a familiar machine name.
- Import rollback metadata must be sufficient to restore source snapshots without reverting later manual CMS edits.

---

### Task 1: Applications schema and migration

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20261206230000_applications_stage2_foundation/migration.sql`
- Test: `tests/unit/applications/schema-contract.test.ts`

**Interfaces:**
- Produces: Prisma models for industries, canonical products, source memberships, processes, steps, equipment candidates, solutions, import batches, and import changes.
- Consumes: existing `Product`, `ProductModel`, `MediaAsset`, `SitePage`, and `PublicationStatus` models.

- [ ] **Step 1: Write the failing schema contract test**
  Assert that the generated Prisma schema exposes the Applications model and relation names required by Tasks 2–4 and that equipment verification links are nullable.
- [ ] **Step 2: Run the test and verify it fails because the models do not exist**
  Run: `npx vitest run tests/unit/applications/schema-contract.test.ts`
  Expected: FAIL with missing Applications models.
- [ ] **Step 3: Add the minimal Prisma schema and matching SQL migration**
  Keep stable source IDs, unique slugs/codes, source JSON/hash/version fields, editable draft fields, review status, archive timestamps, and indexed foreign keys. Use restrictive deletes for taxonomy and cascade only for import audit children.
- [ ] **Step 4: Generate Prisma Client and run the schema contract test**
  Run: `npx prisma generate && npx vitest run tests/unit/applications/schema-contract.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  Commit message: `feat: add applications data foundation schema`

### Task 2: Dataset validation and deterministic import plan

**Files:**
- Create: `prisma/data/applications/zyron-applications-v1.json`
- Create: `lib/applications/dataset-schema.ts`
- Create: `lib/applications/import-plan.ts`
- Test: `tests/unit/applications/import-plan.test.ts`

**Interfaces:**
- Consumes: the server-only JSON dataset and Task 1 stable model keys.
- Produces: `parseApplicationsDataset(raw)`, `buildApplicationsImportPlan(dataset)`, `ApplicationsIntegrityReport`, and deterministic canonical-product/membership mappings.

- [ ] **Step 1: Write failing tests for exact counts, IDs, canonicalization, and malformed references**
  Hand-check expected counts: 22 industries, 392 source memberships, 389 canonical products, 14 processes, 1,493 steps, 5,231 candidate links; verify duplicate names retain six source memberships across three canonical names.
- [ ] **Step 2: Run the tests and verify they fail because the parser and planner do not exist**
  Run: `npx vitest run tests/unit/applications/import-plan.test.ts`
  Expected: FAIL with missing modules.
- [ ] **Step 3: Add the server-only source file, strict Zod parser, cross-reference validation, and deterministic planner**
  Normalize canonical product names without deleting source labels; keep original IDs and provenance. Reject unknown references and duplicate IDs before returning a plan.
- [ ] **Step 4: Run the focused tests**
  Run: `npx vitest run tests/unit/applications/import-plan.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  Commit message: `feat: validate complete applications dataset`

### Task 3: Safe importer, dry run, apply, and rollback plan

**Files:**
- Create: `lib/applications/importer.ts`
- Create: `scripts/import-applications-database.ts`
- Modify: `package.json`
- Test: `tests/unit/applications/importer.test.ts`

**Interfaces:**
- Consumes: `buildApplicationsImportPlan(dataset)` from Task 2 and Prisma models from Task 1.
- Produces: `planApplicationsImport(existing, incoming)`, `importApplicationsDataset({ database, dataset, write })`, dry-run JSON reports, guarded production writes, and source-only rollback metadata.

- [ ] **Step 1: Write failing tests for manual-edit preservation, idempotency, candidate visibility, and rollback snapshots**
  Assert that changed source data never replaces editorial text, verified catalog links, or review decisions; public eligibility requires `VERIFIED` plus a canonical catalog relation.
- [ ] **Step 2: Run the tests and verify they fail because importer behavior does not exist**
  Run: `npx vitest run tests/unit/applications/importer.test.ts`
  Expected: FAIL with missing importer.
- [ ] **Step 3: Implement pure merge/visibility rules and transactional importer**
  Default CLI mode is dry-run. `--write` requires explicit authorization for production-like databases. Persist import batch reports and before/after source snapshots; never mutate editorial columns on updates.
- [ ] **Step 4: Run focused tests and a local dry run without database writes**
  Run: `npx vitest run tests/unit/applications/importer.test.ts && npm run applications:import -- --dry-run --file=prisma/data/applications/zyron-applications-v1.json`
  Expected: PASS and a report with the exact source counts and `write: false`.
- [ ] **Step 5: Commit**
  Commit message: `feat: add safe applications import pipeline`

### Task 4: Integrity report and CMS architecture contract

**Files:**
- Create: `scripts/verify-applications-dataset.ts`
- Create: `docs/zyron-cms/applications-stage2-architecture.md`
- Modify: `package.json`
- Test: `tests/unit/applications/integrity-report.test.ts`

**Interfaces:**
- Consumes: Task 2 integrity report and Task 3 visibility/merge rules.
- Produces: `npm run applications:verify`, a machine-readable reconciliation report, and the Stage 3 CMS/API/page-query contract.

- [ ] **Step 1: Write a failing test for per-industry reconciliation and all 14 process codes**
  Assert exact industry row totals, source membership equality, orphan count zero, and process code order `S/L/P/B/F/R/H/D/C/W/X/RF/ST/VG`.
- [ ] **Step 2: Run the test and verify it fails because the report formatter does not exist**
  Run: `npx vitest run tests/unit/applications/integrity-report.test.ts`
  Expected: FAIL with missing report module.
- [ ] **Step 3: Implement verification script and document the CMS design**
  Define admin routes, roles, archive/restore, draft/publish/version behavior, media and SEO editability, paginated server queries, import dry-run/conflict/rollback screens, and the rule that imports never overwrite human edits.
- [ ] **Step 4: Run verification, typecheck, lint for changed files, and the full unit suite**
  Run: `npm run applications:verify && npm run typecheck && npm test`
  Expected: exact counts, zero orphans, and all tests pass.
- [ ] **Step 5: Commit**
  Commit message: `docs: define applications cms data contract`

