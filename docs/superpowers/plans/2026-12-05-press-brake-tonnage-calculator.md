# Press Brake Tonnage Calculator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Bending Machines Smart Machine Selector with an accurate, CMS-editable, responsive press-brake tonnage calculator without changing other category pages.

**Architecture:** Keep the existing category selector node and add a calculator layout. Put engineering data and pure calculations outside React, render the calculator through a dedicated client component, and publish only the Bending selector node through an idempotent gated script.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Zod, Vitest, Testing Library, Playwright, existing category-page CSS/CMS.

**Spec:** `docs/superpowers/specs/2026-12-05-press-brake-tonnage-calculator-design.md`

## Global Constraints

- Preserve the Bending category page's H1, module order, `#machine-selector` anchor, sticky navigation, and all non-selector modules.
- Do not alter the selector rendered by any other category page.
- Use mm, MPa, and kN internally and convert only at input/output boundaries.
- Do not invent a product model or capacity; use the engineering-contact fallback until verified data is available.
- Follow the exact supplied formula and conversions; round only in the UI.

## Review Focus

- Unit toggling must preserve physical values after repeated Metric/Imperial changes.
- Custom V-die values must survive thickness changes and preset/custom toggling.
- Invalid, empty, zero, negative, non-finite, and out-of-range values must never render NaN or Infinity.
- Bottoming and Coining must not present the air-bend radius as an actual result.
- URL restoration must reject malformed parameters and fall back safely without clearing valid state.

---

### Task 1: Engineering data and pure calculation core

**Files:**
- Create: `data/press-brake-tonnage-calculator.ts`
- Create: `lib/category-page/press-brake-tonnage-calculator.ts`
- Test: `tests/unit/category-page/press-brake-tonnage-calculator.test.ts`

**Interfaces:**
- Produces material/V-die/method data, defaults, `validatePressBrakeCalculatorInput`, `calculatePressBrakeTonnage`, unit converters, `serializeCalculatorState`, and `parseCalculatorState`.

- [ ] Write the failing formula, die-table, validation, unit-conversion, and URL round-trip tests.
- [ ] Run the test file and confirm failure because the calculator modules do not exist.
- [ ] Implement the data and pure functions with the exact constants from the spec.
- [ ] Run the test file and confirm every case passes.

### Task 2: CMS schema and Bending-specific calculator content

**Files:**
- Modify: `lib/category-page/schemas.ts`
- Modify: `lib/category-page/types.ts`
- Create: `lib/category-page/bending-tonnage-calculator.ts`
- Modify: `lib/category-page/defaults.ts`
- Modify: `components/admin/category-pages/CategoryModuleEditor.tsx`
- Test: `tests/unit/category-page/bending-tonnage-calculator.test.ts`
- Test: `tests/unit/category-page/admin-builder.test.tsx`

**Interfaces:**
- Consumes calculator defaults from Task 1.
- Produces a schema-backed `PRESS_BRAKE_TONNAGE_CALCULATOR` layout and complete editable content for the Bending page.

- [ ] Write failing schema/document/admin-editability tests.
- [ ] Run the tests and confirm the new layout/content is absent.
- [ ] Extend the selector schema, add editable labels, and apply calculator content only for `bending-machines` defaults.
- [ ] Run the tests and confirm they pass.

### Task 3: Responsive calculator UI and browser actions

**Files:**
- Create: `components/category-page/PressBrakeTonnageCalculator.tsx`
- Modify: `components/category-page/sections/SelectorSection.tsx`
- Modify: `components/category-page/category-page.css`
- Test: `tests/unit/category-page/press-brake-tonnage-calculator-ui.test.tsx`
- Test: `tests/unit/category-page/rendering.test.tsx`

**Interfaces:**
- Consumes the pure functions and calculator CMS content from Tasks 1–2.
- Produces accessible real-time inputs/results, Calculate/Reset/Copy/Link/Print actions, recommendation fallback, explanatory content, FAQs, and WebApplication JSON-LD.

- [ ] Write failing UI tests for defaults, live calculation, validation, unit switching, custom die persistence, reset, clipboard/link, and other-category preservation.
- [ ] Run the tests and confirm the calculator UI is not rendered.
- [ ] Implement the client component, conditional section rendering, and responsive/print CSS.
- [ ] Run the UI/rendering tests and confirm they pass.

### Task 4: Idempotent publication and production build integration

**Files:**
- Create: `lib/deployment/bending-tonnage-calculator-publication-gate.ts`
- Create: `scripts/publish-bending-tonnage-calculator.ts`
- Modify: `scripts/vercel-build.ts`
- Modify: `package.json`
- Test: `tests/unit/deployment/bending-tonnage-calculator-publication-gate.test.ts`
- Test: `tests/integration/category-page/bending-tonnage-calculator-publication.test.ts`

**Interfaces:**
- Consumes the document transformer from Task 2.
- Produces a production-gated, idempotent update to only the Bending page's selector node.

- [ ] Write failing gate and publication tests.
- [ ] Run them and confirm failure before implementation.
- [ ] Implement the gate, publisher, scripts, page version, and audit log.
- [ ] Run unit and integration tests and confirm idempotence and module preservation.

### Task 5: Whole-feature verification and publication

**Files:**
- Modify: `design-qa.md`

**Interfaces:**
- Consumes the finished feature from Tasks 1–4.
- Produces verification evidence and the published Bending calculator module.

- [ ] Run targeted tests, full typecheck, lint, unit suite, integration test, and production build.
- [ ] Start the production build locally and inspect desktop, tablet, mobile, keyboard, URL restoration, print styling, and horizontal overflow.
- [ ] Record visual QA evidence in `design-qa.md`.
- [ ] Commit only the intended files, push the current branch, deploy with the one-time gate, and verify the live module.
