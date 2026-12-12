# Seven Bending Product Detail Pages Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the hydraulic-guillotine page content, images and presentation to seven bending/folding product pages while preserving each page's identity, technical parameters and SEO.

**Architecture:** Add an allowlisted pure clone function, route the seven slugs through the existing hydraulic-guillotine renderer, and add an idempotent production publication script that skips unpublished CMS drafts. Reuse the existing page service, schema and deployment-gate conventions.

**Tech Stack:** Next.js 15, React 19, TypeScript, Prisma, Vitest, Tailwind CSS

**Spec:** `docs/superpowers/specs/2026-12-12-bending-product-detail-sync-design.md`

## Global Constraints

- Do not change any page outside the seven exact target slugs.
- Keep each target's entire technical-specification section.
- Keep distinct SEO title, description and canonical for every target.
- Keep CMS editability and never overwrite unpublished target drafts.

## Review Focus

- An unsupported slug must be rejected.
- Source and target objects must remain unmodified.
- All seven slugs must use the reference presentation; a generic slug must not.
- SEO metadata must be unique and canonical to the correct product path.
- The publication gate must run only for the main production project.

---

### Task 1: Allowlisted content clone and SEO

**Files:**
- Create: `lib/product-detail/bending-guillotine-content.ts`
- Test: `tests/unit/product-detail/bending-guillotine-content.test.ts`

- [ ] Write failing tests for all seven slugs, preserved technical specifications, unique SEO, immutability and unsupported-slug rejection.
- [ ] Run the test and confirm it fails because the module is missing.
- [ ] Implement the pure clone function and explicit metadata map.
- [ ] Run the test and confirm it passes.

### Task 2: Scoped renderer selection

**Files:**
- Modify: `components/product-detail/ProductDetailPageTemplate.tsx`
- Test: `tests/unit/product-detail/bending-guillotine-template.test.tsx`

- [ ] Write a failing test proving all seven target slugs use the hydraulic-guillotine presentation and an unrelated slug does not.
- [ ] Add the shared allowlist helper to the renderer condition.
- [ ] Run the test and confirm it passes.

### Task 3: Safe one-time CMS publication

**Files:**
- Create: `scripts/publish-bending-product-details.ts`
- Create: `lib/deployment/bending-product-detail-release-gate.ts`
- Modify: `scripts/vercel-build.ts`
- Modify: `package.json`
- Test: `tests/unit/deployment/bending-product-detail-release-gate.test.ts`

- [ ] Write a failing production-gate test.
- [ ] Implement the production-only gate and allowlisted publication script.
- [ ] Wire the command into the build without changing other release tasks.
- [ ] Run focused tests, typecheck, lint and build.
