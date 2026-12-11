# Product SEO and Shearing Redirect Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Correct the three shearing product metadata records, preserve the guillotine page metadata, and permanently redirect the legacy shearing category URL without changing visible frontend content.

**Architecture:** Resolve product-detail SEO at the metadata boundary from the product slug so already-published contaminated CMS snapshots render correct metadata immediately, while the three copy helpers retain target-specific SEO for future publications. Add one exact Next.js permanent redirect and replace the one remaining internal legacy URL.

**Tech Stack:** Next.js 15 App Router, React, TypeScript, Vitest, Vercel redirects.

**Spec:** User request in the current conversation; no separate specification file.

## Global Constraints

- Do not change visible H1 text, body copy, images, layout, styles, or frontend module structure.
- Titles must use the requested product name and a single `| ZYRON` suffix.
- Descriptions must be unique and supported by existing English page copy.
- Canonicals must be self-referencing `https://www.zyroncnc.com` URLs.
- The legacy `/categories/shearing-machines` rule must be exact and permanent.
- Do not deploy or push; deliver code and verification only.
- Do not invent a replacement for `/upload/122952244.m3u8` without repository evidence.

## Review Focus

- An already-published CMS snapshot containing guillotine SEO must still render the correct metadata for each target slug.
- Open Graph and Twitter fields must match the corrected title and description.
- Canonical normalization must not create duplicate brand suffixes or wrong product URLs.
- The redirect must affect only `/categories/shearing-machines` and complete in one hop.
- Existing visible product content must remain byte-for-byte untouched by this work.

---

### Task 1: Product-specific SEO resolution

**Files:**
- Create: `lib/product-detail/seo.ts`
- Modify: `lib/product-detail/publication.ts`
- Modify: `lib/product-detail/compact-electric-content.ts`
- Modify: `lib/product-detail/energy-saving-electric-content.ts`
- Modify: `lib/product-detail/hydraulic-swing-beam-content.ts`
- Modify: `tests/unit/product-detail/publication.test.ts`
- Modify: `tests/unit/product-detail/compact-electric-content.test.ts`
- Modify: `tests/unit/product-detail/energy-saving-electric-content.test.ts`
- Modify: `tests/unit/product-detail/hydraulic-swing-beam-content.test.ts`

**Interfaces:**
- Consumes: `ProductDetailPageContent` and its schema-compatible `seo` object.
- Produces: `resolveProductDetailSeo(content)` for metadata rendering and `resolveProductDetailSeoContent(slug, seo)` for future publication snapshots.

- [ ] **Step 1: Write failing metadata and clone tests**

Assert exact title, description, absolute canonical, Open Graph, and Twitter output for the three affected slugs when their stored SEO is deliberately contaminated with guillotine text. Assert the guillotine page remains unchanged. Update the three clone tests to require target-specific SEO rather than copied source SEO.

- [ ] **Step 2: Run the focused tests and verify RED**

Run: `npm test -- tests/unit/product-detail/publication.test.ts tests/unit/product-detail/compact-electric-content.test.ts tests/unit/product-detail/energy-saving-electric-content.test.ts tests/unit/product-detail/hydraulic-swing-beam-content.test.ts`

Expected: FAIL because metadata currently trusts contaminated stored SEO and clone helpers copy source SEO.

- [ ] **Step 3: Implement the product-specific SEO resolver and use it at both boundaries**

Add exact SEO records for the three slugs, normalize canonical URLs against `https://www.zyroncnc.com`, preserve the guillotine record, and update clone helpers without touching visible content.

- [ ] **Step 4: Run the focused tests and verify GREEN**

Run the same focused test command.

Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `fix: correct shearing product metadata`

### Task 2: Legacy category redirect and internal link

**Files:**
- Modify: `next.config.ts`
- Modify: `data/exchange-table-fiber-laser-cutting-machine-page.ts`
- Create: `tests/unit/seo/shearing-category-redirect.test.ts`

**Interfaces:**
- Consumes: Next.js `redirects()` output and the existing page-content link data.
- Produces: one exact permanent redirect and no remaining internal use of the legacy category URL.

- [ ] **Step 1: Write the failing redirect and internal-link test**

Assert the exact source, destination, and `permanent: true`, and assert exported page content no longer exposes `/categories/shearing-machines`.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- tests/unit/seo/shearing-category-redirect.test.ts`

Expected: FAIL because the redirect is absent and the legacy link remains.

- [ ] **Step 3: Add the exact redirect and update the one internal href**

Do not add wildcards or alter link labels/content.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run the same focused test command.

Expected: PASS.

- [ ] **Step 5: Commit**

Commit message: `fix: redirect legacy shearing category`

### Task 3: Evidence-based indexability audit

**Files:**
- No production-file changes unless a concrete defect is proven.

**Interfaces:**
- Consumes: live HTTP status, robots, canonical, sitemap, and repository link evidence.
- Produces: final report findings for six Search Console URLs and the legacy video URL.

- [ ] **Step 1: Verify all six URLs return 200 and self-canonicalize**
- [ ] **Step 2: Verify robots permits indexing and sitemap contains all six URLs**
- [ ] **Step 3: Search repository and live response for `/upload/122952244.m3u8`**
- [ ] **Step 4: Record findings without speculative fixes**

### Task 4: Full build and actual HTML verification

**Files:**
- No additional production-file changes expected.

**Interfaces:**
- Consumes: built Next.js application and local HTTP responses.
- Produces: actual HTML metadata table and redirect status evidence.

- [ ] **Step 1: Run typecheck, lint, full unit tests, and production build**
- [ ] **Step 2: Start the built app with the existing local environment**
- [ ] **Step 3: Read actual HTML for the four comparison product pages**
- [ ] **Step 4: Verify the legacy URL returns one permanent redirect and the destination returns 200**
- [ ] **Step 5: Commit any verification-only test adjustments if required**
