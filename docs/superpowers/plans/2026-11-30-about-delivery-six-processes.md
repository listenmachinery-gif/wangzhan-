# ABOUT ZYRON Delivery Six Processes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Render and edit six delivery-process cards in the ABOUT ZYRON `FROM OUR WORKSHOP TO YOUR FACTORY` area without changing any existing copy or other sections.

**Architecture:** Add a pure document normalizer that appends missing default process cards 04–06. Use it at the public and admin document boundaries so legacy three-card database content is upgraded in memory without overwriting unrelated CMS data.

**Tech Stack:** Next.js 15, React 19, TypeScript, Zod page-builder schema, Vitest, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-about-delivery-six-processes-design.md`

## Global Constraints

- Keep current delivery heading, description, first three process cards, and all other ABOUT content unchanged.
- Desktop layout is three columns and two rows; tablet is two columns; mobile is one column.
- Reuse the existing structured repeater and media library.
- Never truncate documents that already contain six or more process cards.

## Review Focus

- A legacy three-item published document must gain exactly items 04–06 while preserving all existing fields.
- A customized four- or five-item document must reach six without duplicating an existing default number.
- A six- or eight-item document must be returned unchanged.
- Admin editing must persist text and a media-library replacement for the sixth item.
- Public desktop and mobile layouts must not clip, overlap, or overflow.

---

### Task 1: Six-process document normalization

**Files:**
- Create: `lib/page-builder/about-delivery-processes.ts`
- Modify: `lib/page-builder/about-zyron-content.ts`
- Test: `tests/unit/page-builder/about-delivery-processes.test.ts`
- Test: `tests/unit/page-builder/about-zyron-content.test.ts`

**Interfaces:**
- Produces: `ensureSixAboutDeliveryProcesses(document: PageDocument): PageDocument`
- Produces: `ADDITIONAL_ABOUT_DELIVERY_PROCESSES`

- [ ] Write tests proving three items become six without changing existing content, partially customized documents fill only missing defaults, and six-or-more-item documents remain unchanged.
- [ ] Run the focused tests and confirm the missing helper/default items fail for the expected reason.
- [ ] Implement the pure normalizer and add default items 04–06.
- [ ] Run the focused tests and confirm they pass.
- [ ] Commit the normalization task.

### Task 2: Public and admin integration

**Files:**
- Modify: `app/(site)/factory/page.tsx`
- Modify: `app/admin/pages/[id]/edit/page.tsx`
- Modify: `app/admin/about/page.tsx`
- Test: `tests/unit/page-builder/about-zyron-rendering.test.tsx`
- Test: `tests/unit/page-builder/editor.test.tsx`
- Test: `tests/unit/admin/about-navigation.test.ts`

**Interfaces:**
- Consumes: `ensureSixAboutDeliveryProcesses(document)` from Task 1.

- [ ] Write rendering and editor tests for six cards, six media controls, sixth-item persistence, and direct delivery-module selection from `/admin/about`.
- [ ] Run the focused tests and confirm they fail because the legacy document is not normalized at the public/admin boundaries.
- [ ] Apply the normalizer to public and admin documents and direct the ABOUT admin shortcut to `about-global-delivery`.
- [ ] Run the focused tests and confirm they pass.
- [ ] Run full tests, lint, typecheck, production build, and desktop/mobile rendered QA.
- [ ] Commit the integration task.
