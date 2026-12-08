# Hydraulic Guillotine Product Details Grid Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorder Product Details before Core Advantages and recreate the selected reference’s image-led feature grid as two rows of three cards.

**Architecture:** Add an optional anchor order to the reusable sticky navigation, use it only in the specialized hydraulic-guillotine renderer, and replace the current callout composition with a server-rendered six-card feature grid. Keep content sourced from the existing CMS schema and publish seed.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Vitest, Testing Library

**Spec:** `docs/superpowers/specs/2026-12-08-hydraulic-guillotine-product-details-grid-design.md`

## Global Constraints

- Preserve all other modules and verified technical data.
- Exactly six visible cards in a 3 × 2 desktop grid.
- Images and text remain CMS editable.
- Do not copy XPENG code or assets.

## Review Focus

- Sticky navigation order matches rendered section order.
- Six cards remain readable when CMS text is longer than the seeded copy.
- Missing optional images do not collapse card content.
- Mobile has no horizontal overflow.
- Other product detail pages retain the default navigation order.

---

### Task 1: Pin the new order and grid behavior

**Files:**
- Modify: `tests/unit/product-detail/hydraulic-guillotine-template.test.tsx`

- [ ] Add assertions for the specialized nav and section order.
- [ ] Add assertions for exactly six Product Details feature cards.
- [ ] Run the focused test and confirm it fails for the missing behavior.

### Task 2: Add configurable sticky-nav order

**Files:**
- Modify: `components/product-detail/ProductDetailStickyNav.tsx`

- [ ] Accept an optional `anchors` prop that defaults to `PRODUCT_DETAIL_ANCHORS`.
- [ ] Use the supplied anchors for observation and rendering.
- [ ] Keep default behavior unchanged for every other product page.

### Task 3: Build the image-led Product Details grid

**Files:**
- Modify: `components/product-detail/HydraulicGuillotineProductDetailPage.tsx`
- Modify: `lib/product-detail/hydraulic-guillotine-content.ts`
- Modify: `tests/unit/product-detail/hydraulic-guillotine-content.test.ts`

- [ ] Move Product Details before Core Advantages.
- [ ] Render six 16:9 image cards in a three-column desktop grid with bottom gradient copy and hover zoom.
- [ ] Seed exactly six editable detail items and bump the one-time release fingerprint.
- [ ] Run focused tests until green.

### Task 4: Verify the responsive result

**Files:**
- Modify: `design-qa.md`

- [ ] Run the full unit suite, lint, typecheck, and production build.
- [ ] Capture desktop and mobile renderings and check order, card count, image crop, hover/focus styling, and overflow.
- [ ] Record the final comparison result in `design-qa.md`.
