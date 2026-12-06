# Shearing Overview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the reference-matched, CMS-editable Shearing Machines overview module.

**Architecture:** Add backward-compatible overview schema fields and a legacy-content upgrade helper, render a dedicated diagram layout from the supplied asset, and expose every new field in the existing category page builder. The specialized path is activated only for the Shearing overview layout and keeps body copy at regular weight.

**Tech Stack:** Next.js 15, React, TypeScript, Zod, CSS, Vitest, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-shearing-overview-design.md`

## Global Constraints

- Preserve the supplied 1774 × 887 diagram without cropping or distortion.
- Keep all copy in English on the public page.
- Reuse the existing category page editor and draft/publish flow.
- Do not change other category modules or category pages.
- Do not publish or deploy in this task.

## Review Focus

- Existing published Shearing content lacks the new fields: it must upgrade safely without overwriting later intentional edits.
- Other category overview documents must retain their existing layout.
- Annotation percentages at 0 or 100 must remain valid and bounded.
- Mobile rendering must keep the whole diagram and avoid document-level overflow.
- Missing diagram artwork must retain an honest empty-media state.

---

### Task 1: Overview content contract and legacy upgrade

**Files:**
- Modify: `lib/category-page/schemas.ts`
- Create: `lib/category-page/shearing-overview.ts`
- Modify: `lib/category-page/defaults.ts`
- Test: `tests/unit/category-page/shearing-overview.test.ts`

**Interfaces:**
- Produces: `upgradeShearingOverviewContent(raw: unknown): unknown` and schema fields `layout`, `diagramAnnotations`.
- Consumes: existing `CategoryOverviewContent` and the legacy Shearing overview title as the upgrade marker.

- [ ] Write tests for safe legacy upgrade, preservation of intentional content, annotation bounds, and unchanged non-Shearing overview data.
- [ ] Run the focused test and confirm it fails because the new contract does not exist.
- [ ] Implement the schema, helper, and Shearing default content using the supplied English copy and annotation coordinates.
- [ ] Run the focused test and confirm it passes.
- [ ] Commit the contract and tests.

### Task 2: Reference-matched public rendering

**Files:**
- Modify: `components/category-page/CategoryPageRenderer.tsx`
- Modify: `components/category-page/sections/PrimarySections.tsx`
- Modify: `components/category-page/category-page.css`
- Add: `public/products/shearing/overview/shearing-principle-diagram.png`
- Test: `tests/unit/category-page/rendering.test.tsx`

**Interfaces:**
- Consumes: `upgradeShearingOverviewContent` and parsed `CategoryOverviewContent` from Task 1.
- Produces: `data-category-overview-layout="shearing-diagram"` with semantic copy and positioned annotations.

- [ ] Add a rendering test asserting the dedicated layout, supplied image, semantic H2, callout labels, captions, and no legacy application cards.
- [ ] Run the focused rendering test and confirm it fails on the missing layout.
- [ ] Copy the supplied binary asset and implement the responsive renderer and styles.
- [ ] Run focused tests and confirm they pass.
- [ ] Commit the public module.

### Task 3: Existing admin editor integration

**Files:**
- Modify: `components/admin/category-pages/CategoryModuleEditor.tsx`
- Test: `tests/unit/category-page/category-module-editor.test.tsx`

**Interfaces:**
- Consumes: the schema and legacy upgrade helper from Task 1.
- Produces: editable layout, diagram image, annotation text, type, alignment, and X/Y percentage fields through the existing editor callback.

- [ ] Add an editor test proving legacy Shearing content displays the upgraded fields and editing an annotation returns normalized content.
- [ ] Run the focused editor test and confirm it fails.
- [ ] Add labels/select controls and normalize overview content before field rendering.
- [ ] Run the focused editor test and confirm it passes.
- [ ] Run lint, typecheck, full tests, production build, responsive browser captures, and design QA.
- [ ] Commit the admin integration and QA evidence.

