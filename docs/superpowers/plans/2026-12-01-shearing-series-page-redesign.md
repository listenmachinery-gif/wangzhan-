# Shearing Machines Series Page Implementation Plan

> **For Codex:** Execute this plan in order. Use test-first changes, keep all non-shearing category behavior unchanged, and verify the rendered page before production publication.

## Task 1: Define the shearing document contract

**Files:**
- Create: `tests/category-page/shearing-series-document.test.ts`
- Modify: `lib/category-page/schemas.ts`
- Modify: `lib/category-page/types.ts`
- Modify: `lib/page-builder/schema.ts`

1. Add failing tests for the seven exact module labels and five products.
2. Add `CATEGORY_COMPARISON` and backward-compatible fields for the richer layouts.
3. Run the focused test and confirm it progresses from failing to passing.

## Task 2: Build the shearing-specific page document

**Files:**
- Modify: `lib/category-page/defaults.ts`
- Modify: `components/admin/category-pages/CategoryModuleEditor.tsx`

1. Add a shearing-only document builder containing the supplied English copy.
2. Preserve the generic builder for all other categories.
3. Connect five real products and local assets using existing product URLs.
4. Ensure every new nested field is editable in the existing category page editor.

## Task 3: Implement the public renderers

**Files:**
- Modify: `components/category-page/CategoryPageRenderer.tsx`
- Modify: `components/category-page/sections/PrimarySections.tsx`
- Modify: `components/category-page/sections/ContentSections.tsx`
- Modify: `components/category-page/CategoryInteractive.tsx`
- Modify: `components/category-page/category-page.css`

1. Add the comparison renderer.
2. Add shearing layout variants without changing legacy category rendering.
3. Implement product showcase navigation, engineering cards, application cards, and the selection CTA.
4. Confirm keyboard focus, mobile overflow handling, and reduced-motion behavior.

## Task 4: Add safe one-time publication

**Files:**
- Create: `lib/deployment/shearing-series-publication-gate.ts`
- Create: `scripts/publish-shearing-series-page.ts`
- Create: `tests/deployment/shearing-series-publication-gate.test.ts`
- Modify: `scripts/vercel-build.ts`

1. Test the gate token and non-production behavior.
2. Build the publication script around the existing page record, category data, products, and page-version history.
3. Run the script only after a successful production build when the one-time token is present.

## Task 5: Verify and publish

1. Run focused tests, full unit tests, lint, typecheck, and production build.
2. Start the site and inspect desktop and mobile layouts with browser screenshots.
3. Record visual QA in `design-qa.md` and correct any clipping, overlap, or contrast issues.
4. Commit and push the exact verified source.
5. Deploy a preview, verify routes and screenshots, then deploy production with the one-time publication gate.
6. Confirm the live page, admin route protection, anchors, product links, and absence of console/server errors.
7. Remove the one-time gate and redeploy the clean source.

