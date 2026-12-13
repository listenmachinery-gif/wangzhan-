# Shearing SEO Comprehensive Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve the six authorized shearing pages' technical SEO, inquiry accuracy, crawlability, content usefulness, and measured performance without changing the established visual design or unverified machine data.

**Architecture:** Keep the existing Next.js App Router, CMS publication model, unified product-detail renderer, and inquiry pipeline. Apply narrowly scoped, slug-aware normalization only where copied legacy content is demonstrably wrong, keep metadata and public URL mapping in their current centralized helpers, and add any new content through reusable existing-design sections rather than page rewrites.

**Tech Stack:** Next.js 15, React, TypeScript, Tailwind CSS, Prisma/PostgreSQL, Vitest, Playwright.

**Spec:** `/Users/zhangmingwei/.codex/attachments/5daa834f-e91f-4125-8602-ba5508dd7114/Pasted text.txt`

## Global Constraints

- Scope is limited to the shearing series page and five named shearing product pages, plus strictly necessary shared helpers.
- Preserve all existing layout, module order, imagery, typography, colors, links, and user-authored CMS content unless the spec identifies a verified defect.
- Never invent or infer machine specifications, price, availability, reviews, ratings, certifications, warranty, or energy savings.
- Do not restore `Product` structured data that requires unsupported offers/reviews/ratings; retain accurate `WebPage`, `Organization`, and `BreadcrumbList` data for inquiry-only products.
- No production deployment, production merge, production data deletion, or real inquiry email.
- Unverified Q11G widths and swing-beam strength units are report-only and marked `Manual Confirmation Required`.

## Review Focus

- CMS content that was manually edited must win over legacy defaults and must not be overwritten by slug-specific normalization.
- The small electric page must submit and expose the canonical public slug rather than the retired compact slug.
- Shared product-detail changes must not alter bending, rolling, laser, press, duct, or shredding pages.
- Product identity must remain correct in visible copy, hidden inputs, API payload, stored lead text, and notification email rendering.
- Added crawlable content must preserve heading uniqueness, mobile width, keyboard behavior, and the current module order.

---

### Task 1: Baseline and evidence ledger

**Files:**
- Create: `docs/reports/2026-12-13-shearing-seo-baseline.md`
- Create: `docs/reports/2026-12-13-shearing-article-plan.md`

**Interfaces:**
- Consumes: production HTML, repository data, Git history, and existing screenshots.
- Produces: an auditable before-state and a list of evidence-backed versus unverified issues.

- [ ] Record Git state, route architecture, current metadata, canonical, headings, schema types, inquiry identity, links, image alts, redirects, sitemap, robots, screenshots, and performance measurements.
- [ ] Trace the Q11G width and swing-beam strength-unit values through repository data and Git history; do not change them unless a verified source exists.
- [ ] Document the 15 requested article briefs as unpublished planning only.

### Task 2: Product identity and inquiry correctness

**Files:**
- Modify: `components/product-detail/HydraulicGuillotineProductDetailPage.tsx`
- Modify: `components/product-detail/ProductDetailInquiry.tsx`
- Modify: `lib/products/public-product-url.ts`
- Test: relevant product-detail and inquiry tests under `tests/`

**Interfaces:**
- Consumes: internal CMS slug and `productPublicSlug()` / `productPublicPath()`.
- Produces: correct public identity in displayed copy, hidden inputs, request payload, lead message, source URL, and notification rendering.

- [ ] Add failing tests for all five product identities, including the small-electric canonical slug and foot-operated name.
- [ ] Normalize only demonstrably copied default form copy; preserve genuinely customized CMS copy.
- [ ] Verify the API/service/email pipeline with mocks and no real message delivery.

### Task 3: Metadata, canonical, redirects, sitemap, and crawl controls

**Files:**
- Modify: `lib/product-detail/seo.ts`
- Modify: `app/(site)/products/series/[id]/page.tsx`
- Verify: `next.config.ts`, `app/sitemap.ts`, `app/robots.ts`
- Test: metadata, route, sitemap, robots, and redirect tests under `tests/`

**Interfaces:**
- Produces: the six verified titles/descriptions, self-referencing canonical/OG URLs, one-hop permanent redirects, and canonical-only sitemap entries.

- [ ] Write exact metadata expectations before implementation.
- [ ] Apply only claims supported by current product data.
- [ ] Assert no meta keywords, no old compact URL in sitemap/internal links, no accidental noindex, and no redirect chain.

### Task 4: Safe content accuracy and semantic fixes

**Files:**
- Modify: `components/product-detail/HydraulicGuillotineProductDetailPage.tsx`
- Create or modify: focused shearing-only content helpers under `lib/product-detail/`
- Test: shearing renderer tests under `tests/`

**Interfaces:**
- Produces: product-correct image alts, headings, descriptions, and foot-shear mechanical terminology without changing asset URLs or layout.

- [ ] Add tests proving copied guillotine alt/copy is corrected only on affected shearing pages.
- [ ] Preserve manually edited non-default CMS fields.
- [ ] Keep unverified technical values unchanged and list them for manual confirmation.

### Task 5: Controlled crawlable additions

**Files:**
- Modify: `lib/product-detail/schema.ts`
- Modify: `components/product-detail/HydraulicGuillotineProductDetailPage.tsx`
- Create: shearing FAQ/related-machine data helper under `lib/product-detail/`
- Test: schema, SSR markup, links, headings, keyboard behavior, and mobile rendering.

**Interfaces:**
- Produces: visible breadcrumb, five product-specific FAQ sets, and related-machine links using existing styles and real routes.

- [ ] Add optional fields compatibly so existing CMS documents and non-shearing pages remain unchanged.
- [ ] Do not add FAQ rich-result markup solely for search appearance.
- [ ] Preserve the foot page's no-options structure and existing related content.

### Task 6: Series-page evidence-backed improvements

**Files:**
- Modify only the existing shearing series component/data files proven by repository search.
- Test: series SSR content, five direct product links, selector boundaries, table overflow, and mobile width.

**Interfaces:**
- Produces: accurate product-range copy, crawlable links, and a static selection guide; selector or comparison changes occur only where supported by source data.

- [ ] Verify the existing selector's 6000 mm boundary against the actual model source.
- [ ] Reject unsupported recommendations in favor of manual engineering confirmation.
- [ ] Leave unverifiable comparison cells unchanged and report them.

### Task 7: Image loading and measured performance

**Files:**
- Modify only image props/configuration proven to improve the six pages without breaking CMS or remote media.
- Create: `docs/reports/2026-12-13-shearing-performance.md`

**Interfaces:**
- Produces: correct LCP priority, responsive sizing, lazy loading, stable dimensions, and before/after lab evidence.

- [ ] Measure desktop and mobile transfer/LCP/CLS before changing behavior.
- [ ] Do not globally enable an optimizer if it breaks existing uploaded media.
- [ ] Verify actual browser requests, transparent images, 404s, and layout stability after changes.

### Task 8: Full verification and safe preview handoff

**Files:**
- Create: `docs/reports/2026-12-13-shearing-seo-final.md`
- Create: after screenshots in the review workspace only.

**Interfaces:**
- Produces: test/build results, metadata table, screenshots, Git diff summary, rollback steps, unresolved evidence gaps, and post-deploy Search Console checklist.

- [ ] Run targeted tests, lint, typecheck, full test suite where available, and production build.
- [ ] Read rendered HTML for all six pages and test redirect status/location/final 200.
- [ ] Regression-test representative non-shearing product pages and desktop/mobile overflow.
- [ ] Mark every result `Fixed`, `Already Correct`, `Manual Confirmation Required`, `Not Tested`, or `Blocked`.
- [ ] Create a safe preview only if its environment contains the required CMS data; do not merge or deploy production.
