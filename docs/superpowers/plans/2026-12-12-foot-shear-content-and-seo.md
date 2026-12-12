# Foot Shear Content Recovery and SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recover the confirmed Foot Shear CMS layout changes without overwriting the current H1, specifications, URL, or edited media, and publish correct product-specific SEO metadata.

**Architecture:** Extend the existing unified product-detail schema and renderer with the previously implemented optional related-products section. Reuse the existing one-time CMS publication workflow to copy the approved Energy-Saving Electric Shear presentation while preserving Foot Shear identity, specifications, canonical URL, and the exact SEO copy requested here. Keep the runtime SEO resolver as a compatibility fallback for already-published legacy CMS data.

**Tech Stack:** Next.js 15, React, TypeScript, Prisma, Zod, Vitest, Testing Library, Vercel.

**Spec:** User request in this chat dated 2026-12-12, plus the recovered local design at `docs/superpowers/specs/2026-12-11-foot-shear-unified-detail-design.md` from commits `76d42da5..96d8dcc6`.

## Global Constraints

- Formal public URL remains `https://www.zyroncnc.com/products/foot-shear`.
- Preserve the current visible H1 and the Foot Shear technical specification table.
- Recover only confirmed Foot Shear content/layout/editor changes; do not rewrite unrelated body copy.
- Product Details renders four source images; Optional Configurations is omitted; Related Machines contains four editable shearing-machine cards.
- SEO title is `Foot Shearing Machine for Sheet Metal | ZYRON`.
- Meta description is `Explore ZYRON’s foot-operated sheet metal shear for straight cuts. Review machine specifications and request a quote for your sheet metal workshop.`
- ZYRON appears once in the title; canonical remains the formal URL.
- Do not merge or deploy to production without an explicit release instruction.

## Review Focus

- Existing unpublished CMS edits must cause the one-time sync to stop instead of being overwritten.
- Foot Shear identity (H1, product ID, slug, inquiry product name) must not inherit the Energy-Saving Electric machine name.
- Technical columns, rows, units, and note must remain from Foot Shear.
- Legacy CMS metadata must resolve to the requested SEO title/description while future administrator-authored values remain editable after migration.
- Small Electric related-machine links must use the current `/products/small-electric-shearing-machine` URL.

---

### Task 1: Recover the Foot Shear unified layout and editable Related Machines section

**Files:**
- Modify: `lib/product-detail/schema.ts`
- Modify: `components/product-detail/ProductDetailPageTemplate.tsx`
- Modify: `components/product-detail/HydraulicGuillotineProductDetailPage.tsx`
- Modify: `components/product-detail/ProductDetailStickyNav.tsx`
- Modify: `components/admin/product-detail/ProductDetailPageEditor.tsx`
- Test: `tests/unit/product-detail/foot-shear-schema.test.ts`
- Test: `tests/unit/product-detail/foot-shear-template.test.tsx`
- Test: `tests/unit/admin/product-detail-page-editor.test.tsx`

**Interfaces:**
- Produces: optional `sections["related-products"]` CMS data and a `related-products` product-detail anchor.
- Consumes: existing `ProductDetailPageContent`, unified shearing template, and CMS media picker.

- [ ] Add failing schema, renderer, navigation, four-detail-card, no-options, related-card, and editor tests.
- [ ] Run focused tests and verify failures reflect missing recovered behavior.
- [ ] Add the optional schema, Foot Shear section order, four-card related section, four-detail limit, and editor controls.
- [ ] Run focused tests and verify they pass.

### Task 2: Recover safe CMS content synchronization and preserve Foot Shear identity

**Files:**
- Create: `lib/product-detail/foot-shear-content.ts`
- Create: `scripts/publish-foot-shear-product-detail.ts`
- Create: `lib/deployment/foot-shear-detail-release-gate.ts`
- Modify: `package.json`
- Test: `tests/unit/product-detail/foot-shear-content.test.ts`
- Test: `tests/unit/deployment/foot-shear-detail-release-gate.test.ts`

**Interfaces:**
- Consumes: the optional related-products schema from Task 1 and current published Energy-Saving Electric/Foot Shear documents.
- Produces: `cloneEnergySavingContentForFootShear`, `classifyFootShearPublication`, and an explicit publication command.

- [ ] Add failing behavior tests for immutable cloning, four details, preserved Foot Shear H1/specifications/canonical, current related links, and publication conflict/resume/complete states.
- [ ] Run focused tests and verify the expected failures.
- [ ] Implement the recovered content builder and one-time publication command without Vercel build-time database writes.
- [ ] Run focused tests and verify they pass.

### Task 3: Correct the effective Foot Shear SEO source and runtime fallback

**Files:**
- Modify: `lib/product-detail/seo.ts`
- Modify: `lib/product-detail/foot-shear-content.ts`
- Test: `tests/unit/product-detail/publication.test.ts`
- Test: `tests/unit/product-detail/foot-shear-content.test.ts`

**Interfaces:**
- Consumes: Foot Shear CMS clone from Task 2 and `productDetailMetadata`.
- Produces: one canonical, title, description, Open Graph URL/copy, and Twitter copy.

- [ ] Change the existing regression expectations to the exact requested title and description and add a CMS persistence assertion.
- [ ] Run focused tests and verify they fail against the current shorter SEO copy.
- [ ] Update the CMS content source and legacy runtime fallback while preserving administrator-editable SEO after the corrected release.
- [ ] Run focused tests and verify they pass.

### Task 4: Verify the branch and Vercel preview output

**Files:**
- Modify only files required by failures discovered during verification.

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: a reviewable branch/PR and evidence of final HTML output.

- [ ] Run focused tests, full unit tests, typecheck, lint, and production build.
- [ ] Compare the Foot Shear page source before/after for H1, section headings, image references, title, description, and canonical.
- [ ] Update the existing draft PR and wait for Vercel checks.
- [ ] Fetch the preview product URL and verify HTTP 200, one title, one description, unchanged canonical/H1, recovered modules, and absence of Optional Configurations.
- [ ] Report any environment limitation explicitly; do not claim production deployment.

