# Bending Machine FAQ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the supplied production-ready Press Brake and Sheet Metal Folding Machine FAQ to the Bending Machines category page without changing the shared Shearing FAQ.

**Architecture:** Create a typed Bending FAQ content factory that feeds both default documents and a narrow, idempotent database publisher. Reuse the existing `CategoryFaqExplorer`, CMS editor, schema, SEO generator and page renderer unchanged.

**Tech Stack:** Next.js 15, React 19, TypeScript, Zod, Prisma, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-06-bending-machine-faq-design.md`

## Global Constraints

- Preserve all 30 supplied questions and answers.
- Keep the Shearing FAQ and unrelated Bending modules unchanged.
- Use only verified internal routes.
- Maintain server-rendered answers, accessible interactions and CMS editability.
- Do not merge or deploy the paused calculator release.

## Review Focus

- Search across hidden categories must return only matching questions and clear back to the selected category.
- Switching category must show exactly five questions and expand its first question.
- Duplicate category or question IDs must be rejected by the existing schema.
- The publisher must preserve FAQ node style/order and every unrelated node.
- Public content and JSON-LD must never expose `internalNote`.

---

### Task 1: Bending FAQ dataset and default document

**Files:**
- Create: `lib/category-page/bending-faq-document.ts`
- Modify: `lib/category-page/defaults.ts`
- Test: `tests/unit/category-page/bending-faq-document.test.ts`

**Interfaces:**
- Produces: `createBendingFaqContent(): CategoryFaqContent`
- Produces: `applyBendingFaqToDocument(document: PageDocument): PageDocument`

- [ ] Write failing tests for exact section copy, six categories, 30 items, stable IDs, verified links, private-note filtering, default Bending document use, node preservation and idempotence.
- [ ] Run the tests and verify they fail because the Bending FAQ factory is missing.
- [ ] Implement the complete supplied dataset and select it only for `bending-machines` defaults.
- [ ] Run the tests and verify they pass.

### Task 2: Rendering and interaction acceptance

**Files:**
- Create: `tests/unit/category-page/bending-faq-rendering.test.tsx`

**Interfaces:**
- Consumes: `createDefaultCategoryPageDocument` with Bending FAQ content.
- Reuses: `CategoryFaqExplorer` without production changes.

- [ ] Write tests for semantic headings, all 30 server-rendered answers, five visible questions per selected category, search across categories, expand/collapse all, empty search and CTA links.
- [ ] Run the tests against Task 1 and confirm existing shared behavior satisfies the Bending acceptance criteria.

### Task 3: Safe Bending FAQ publication

**Files:**
- Create: `lib/deployment/bending-faq-publication-gate.ts`
- Create: `scripts/publish-bending-faq.ts`
- Modify: `scripts/vercel-build.ts`
- Modify: `package.json`
- Test: `tests/unit/deployment/bending-faq-publication-gate.test.ts`
- Test: `tests/integration/category-page/bending-faq-publication.test.ts`

**Interfaces:**
- Produces: `shouldRunBendingFaqPublication(environment): boolean`
- Produces: `publishBendingFaq({ database, env, apply })`
- Consumes: `applyBendingFaqToDocument` from Task 1.

- [ ] Write failing gate and integration tests for closed-by-default behavior, exact production approval, idempotence, version/audit creation, and unrelated module preservation.
- [ ] Run the tests and verify the expected failures.
- [ ] Implement the gate, transactional publisher, build hook and package command.
- [ ] Run targeted tests, full unit tests, integration test, typecheck, lint and production build.
