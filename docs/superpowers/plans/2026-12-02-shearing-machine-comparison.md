# Shearing Machine Comparison Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recreate the supplied text-only Shearing comparison matrix while preserving the module heading copy and keeping the content editable in the existing category-page CMS.

**Architecture:** Extend the comparison schema with a narrowly scoped layout enum, store the exact reference table copy in Shearing defaults, and add a legacy-content upgrader shared by public rendering and admin editing. Render the new layout in the existing comparison component and isolate its responsive styling in the category stylesheet.

**Tech Stack:** Next.js 15, React 19, TypeScript, Zod, CSS, Vitest, Testing Library

**Spec:** `docs/superpowers/specs/2026-12-02-shearing-machine-comparison-design.md`

## Global Constraints

- Keep the eyebrow, title, and introductory paragraph verbatim.
- Do not show machine images in the comparison table.
- Use the supplied six comparison rows and exact note copy.
- Do not alter Product Range or later modules.
- Keep draft/published CMS behavior and existing authentication unchanged.

## Review Focus

- Previously published Shearing content must upgrade without overwriting intentionally edited comparisons.
- Other category comparison modules must retain the default image-header layout.
- Header and row column counts must remain schema-valid.
- Mobile tables must scroll horizontally without causing page-level overflow.
- Empty secondary note content must not create blank spacing.

---

### Task 1: Comparison data and compatibility

**Files:**
- Create: `lib/category-page/shearing-comparison.ts`
- Modify: `lib/category-page/schemas.ts`
- Modify: `lib/category-page/defaults.ts`
- Modify: `components/category-page/CategoryPageRenderer.tsx`
- Modify: `components/admin/category-pages/CategoryModuleEditor.tsx`
- Test: `tests/unit/category-page/shearing-comparison.test.ts`
- Test: `tests/unit/category-page/shearing-series-document.test.ts`
- Test: `tests/unit/category-page/admin-builder.test.tsx`

**Interfaces:**
- Produces: `upgradeShearingComparisonContent(raw: unknown): unknown`
- Produces: comparison layout `"DEFAULT" | "SHEARING_MATRIX"`

- [ ] Write failing tests for the exact six rows, note, layout, legacy upgrade, edit preservation, and CMS control.
- [ ] Run the focused tests and confirm they fail because the new layout/upgrader does not exist.
- [ ] Add the schema, defaults, upgrader, renderer/editor integration, and layout selector.
- [ ] Run the focused tests and confirm they pass.

### Task 2: Reference table renderer

**Files:**
- Modify: `components/category-page/SectionPrimitives.tsx`
- Modify: `components/category-page/sections/ContentSections.tsx`
- Modify: `components/category-page/category-page.css`
- Test: `tests/unit/category-page/rendering.test.tsx`

**Interfaces:**
- Consumes: `CategoryComparisonContent.layout === "SHEARING_MATRIX"`
- Produces: `data-category-comparison-layout="shearing-matrix"`

- [ ] Write a failing rendering test for the layout marker, six rows, note, and absence of table images.
- [ ] Run the focused rendering test and confirm it fails for the missing layout branch.
- [ ] Implement the text-only responsive matrix and matching typography/styles.
- [ ] Run the focused rendering tests and confirm they pass.

### Task 3: Visual and production verification

**Files:**
- Create temporarily and remove: local visual preview route
- Create locally: `design-qa.md`

- [ ] Capture desktop and mobile previews against the supplied reference.
- [ ] Record and fix any P0–P2 visual issues; set `design-qa.md` to `final result: passed`.
- [ ] Run `npm run lint -- --max-warnings=0`, `npm run typecheck`, `npm test`, and `npm run build`.
- [ ] Commit the verified change without deploying it.
