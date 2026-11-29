# ZYRON Products Featured Machines — Implementation Plan

> **Spec:** `docs/superpowers/specs/2026-11-29-featured-machines-design.md`

**Goal:** Add a configurable, server-rendered Featured Machines second module to `/products`, with three real linked products, reference-matched Bento visuals, and full existing page-builder draft/publish/media integration.

**Architecture:** Extend the existing page-builder with a `FEATURED_MACHINES` node. Store all presentation configuration in the existing `SitePage` draft/published document, resolve associations against existing published Product records, and render the node explicitly after the unchanged Products explorer.

**Stack:** Next.js 15 App Router, React 19, TypeScript, Zod, Prisma, existing page-builder/PageService, CSS Modules, Vitest/Testing Library, Playwright for local visual verification.

## Global constraints

- Do not change the Products first module's UI or behavior.
- Do not change homepage, navigation, or footer.
- Use only the three user-provided ZYRON machine images for defaults.
- Never duplicate or mutate Product records.
- Never deploy or push before the user reviews screenshots.
- Every behavior change follows RED → GREEN testing.

## Task 1: Featured Machines schema, defaults, and resolution

**Files**

- Create: `lib/featured-machines/config.ts`
- Create: `tests/unit/featured-machines/config.test.ts`
- Create: `tests/unit/featured-machines/resolution.test.ts`

**Steps**

1. Write failing tests for the approved defaults, exactly three slots, safe numeric bounds, site-relative media, safe links, ordering/primary normalization, and unpublished/missing product suppression.
2. Run `npx vitest run tests/unit/featured-machines/config.test.ts tests/unit/featured-machines/resolution.test.ts` and verify RED because the module does not exist.
3. Implement strict Zod schemas and typed defaults for general, appearance, typography, and three machine slots.
4. Implement pure resolution helpers that merge linked published-product fallbacks with display overrides and always produce safe real routes.
5. Run the same tests and verify GREEN.

## Task 2: Reference-matched frontend component and real assets

**Files**

- Create: `components/products/FeaturedMachines.tsx`
- Create: `components/products/FeaturedMachines.module.css`
- Create: `tests/unit/featured-machines/FeaturedMachines.test.tsx`
- Add: `public/products/featured-machines/press-brake.png`
- Add: `public/products/featured-machines/fiber-laser-cutting-machine.png`
- Add: `public/products/featured-machines/four-roll-plate-rolling-machine.png`

**Steps**

1. Write failing rendering tests for H2/H3 semantics, exactly three full-card links, ALT text, configured colors/sizing CSS variables, flagship/secondary placement, mobile image selection, and disabled state.
2. Run `npx vitest run tests/unit/featured-machines/FeaturedMachines.test.tsx` and verify RED.
3. Copy the provided transparent ZYRON images into stable public paths without altering their machinery appearance.
4. Implement the server-rendered component with the 56/44 Bento layout, reference-matched background/card treatment, contain-fit imagery, safe transforms, focus states, hover behavior, and reduced-motion support.
5. Run the test and verify GREEN.

## Task 3: Page-builder registration and Products-page placement

**Files**

- Modify: `lib/page-builder/schema.ts`
- Modify: `lib/page-builder/registry.ts`
- Modify: `components/page-builder/renderers.tsx`
- Modify: `app/(site)/products/page.tsx`
- Create: `tests/unit/featured-machines/page-integration.test.tsx`
- Modify: `tests/unit/page-builder/registry.test.tsx`

**Steps**

1. Write failing tests proving `FEATURED_MACHINES` is registered, validates through the page builder, renders after the explorer, and does not alter the explorer input.
2. Run the focused tests and verify RED.
3. Add the new component type, registry definition, and renderer case.
4. Resolve the published node and published products in the Products server page; render the module immediately after `ProductsMachineFinderExperience` and before other after-legacy sections.
5. Add a stable `#machine-series` target if required without changing the first module's layout.
6. Run focused tests and verify GREEN.

## Task 4: Dedicated admin editor

**Files**

- Create: `components/admin/pages/FeaturedMachinesEditor.tsx`
- Create: `tests/unit/featured-machines/FeaturedMachinesEditor.test.tsx`
- Modify: `components/admin/pages/PageBuilder.tsx`
- Modify: `app/admin/pages/[id]/edit/page.tsx`

**Steps**

1. Write failing editor tests for general fields, appearance ranges, product selection, media replacement, ALT editing, desktop/mobile positioning, slot reorder, promote-to-flagship, enable toggles, and reset defaults.
2. Run `npx vitest run tests/unit/featured-machines/FeaturedMachinesEditor.test.tsx` and verify RED.
3. Implement a dedicated editor using existing Product options and `MediaAssetPicker`.
4. Connect it to the PageBuilder special-editor branch and inject a default node for Products pages only when absent.
5. Preserve the existing page-level desktop/tablet/mobile preview plus Save Draft and Save & Publish flow.
6. Run the editor test and existing page-builder editor tests; verify GREEN.

## Task 5: Publication defaults and persistence compatibility

**Files**

- Modify: `scripts/publish-products-explorer.ts`
- Modify: `tests/unit/scripts/publish-products-explorer.test.ts`
- Modify: `lib/services/page-service.ts` only if media-reference discovery does not already traverse nested config paths
- Add or modify page-service media-reference tests if required

**Steps**

1. Write failing tests that the Products publisher preserves an existing Featured Machines node and inserts the approved default node when absent.
2. Test that a draft remains separate from published content and that publishing revalidates `/products` through the existing service.
3. Run focused tests and verify RED.
4. Extend the publisher/default document builder without changing existing explorer/search/selection content.
5. Confirm nested desktop/mobile/background media paths are tracked by existing media reference traversal; make the smallest tested adjustment only if needed.
6. Run focused tests and verify GREEN.

## Task 6: Local visual QA and responsive refinement

**Files**

- Create: `design-qa.md`
- Create local screenshots under the plan workspace (not committed unless useful for documentation)
- Modify component CSS/config only when visual comparison identifies a discrepancy

**Steps**

1. Start the local site with the existing environment and ensure the Products draft contains the default node without publishing externally.
2. Capture desktop (1920×1080), tablet, and mobile screenshots.
3. Compare with `/Users/zhangmingwei/Desktop/5b239ca4-b367-460c-a02a-94118ff4c96d.png` for header rhythm, 56/44 split, card heights, equipment scale, non-overlap, background, and typography continuity with the first module.
4. Record findings in `design-qa.md`.
5. For every discrepancy, add or update a test where practical, apply the correction, and recapture.
6. Mark final visual QA passed only after desktop/tablet/mobile have no cropping, overlap, or horizontal overflow.

## Task 7: Final verification and review handoff

**Files**

- Update documentation only for verified results

**Steps**

1. Run all Featured Machines tests.
2. Run existing Product explorer and page-builder regression tests.
3. Run `npm run lint`.
4. Run `npm run typecheck`.
5. Run `npm test`.
6. Run `npm run build`.
7. Review the entire branch diff against the design spec, including no unintended homepage/nav/footer/first-module changes.
8. Provide desktop and mobile screenshot paths to the user for confirmation.
9. Stop before deployment, push, merge, or production publication.
