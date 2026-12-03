# Homepage Hero 4:3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present the CMS-managed homepage hero as an uncropped 4:3 stage with copy above the machine and the CTA below it.

**Architecture:** Keep `HomeHeroSection` and its content contract intact. Change only its responsive composition and add focused component tests for the stage, zones, image fit, and removed overlay.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, Vitest, Testing Library

**Spec:** `docs/superpowers/specs/2026-12-03-homepage-hero-4x3-design.md`

## Global Constraints

- No changes to homepage content or CMS fields.
- No dark overlay or gradient mask.
- No cropping of the equipment image.
- At 1920px width the stage follows a 1920×1440 (4:3) ratio.

## Review Focus

- Long CMS copy remains readable without covering the machine.
- The primary action stays below the machine at desktop and mobile widths.
- The equipment remains fully visible with no horizontal overflow.
- The page keeps one semantic H1 and one usable CTA link.
- The existing page-builder renderer continues to use the same component contract.

---

### Task 1: Recompose the homepage hero

**Files:**
- Modify: `components/site/home/HomeHeroSection.tsx`
- Create: `tests/unit/homepage/home-hero-section.test.tsx`

**Interfaces:**
- Consumes: the existing `HomeHeroContent` object.
- Produces: the existing rendered hero with stable title, media, and CTA zones.

- [ ] Write tests asserting a 4:3 stage, uncropped media, separated title/CTA zones, and absence of a gradient overlay.
- [ ] Run the focused test and confirm it fails for the missing layout contract.
- [ ] Implement the responsive 4:3 composition without changing content fields.
- [ ] Run focused tests, unit suite, typecheck, lint, and production build.
- [ ] Capture desktop and mobile screenshots for visual review.

