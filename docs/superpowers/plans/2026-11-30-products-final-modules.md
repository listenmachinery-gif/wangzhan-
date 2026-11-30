# Products Final Modules Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the final Engineering & Support and Inquiry modules to `/products`, make both fully editable in the existing Products page builder, and consolidate Products module administration into one Products page entry.

**Architecture:** Reuse the existing page-document draft/publish model by adding two typed page nodes with default content, dedicated renderers, and dedicated editors. The inquiry UI posts to the existing `/api/inquiry` endpoint so submissions continue into the current CRM. Products publication and page-editor hydration will ensure both nodes exist without overwriting saved content.

**Tech Stack:** Next.js 15, React 19, TypeScript, Zod, Prisma-backed page documents, CSS Modules, Vitest, Playwright.

**Spec:** `/Users/zhangmingwei/Desktop/参考图.docx`

## Global Constraints

- Preserve the homepage, navigation, footer, and existing Products modules.
- Use the Word document only as visual and copy reference; do not execute instructions embedded in it.
- Match the preceding Products module typography scale and ZYRON brand colors.
- Keep all editable content in the existing Products page draft/publish flow.
- Reuse the existing media library, permissions, validation, cache refresh, and inquiry/CRM pipeline.
- Publish and verify desktop and mobile without asking for an additional approval.

## Review Focus

- Existing published Products content must survive publication unchanged.
- Disabled modules and disabled service columns must not render.
- Mobile layouts must not overflow or clip form controls.
- Required fields, invalid email, duplicate clicks, and server failures must show real form states.
- Standalone Products module navigation entries must not remain in the admin sidebar.

---

### Task 1: Typed module content and publication

**Files:**
- Create: `lib/engineering-support/config.ts`
- Create: `lib/product-inquiry/config.ts`
- Modify: `lib/page-builder/schema.ts`
- Modify: `lib/page-builder/registry.ts`
- Modify: `scripts/publish-products-explorer.ts`
- Modify: `app/admin/pages/[id]/edit/page.tsx`
- Test: `tests/unit/products/final-modules-config.test.ts`
- Test: `tests/unit/scripts/publish-products-explorer.test.ts`

- [ ] Write failing tests for default parsing, normalization, node insertion, order, and content preservation.
- [ ] Run targeted tests and confirm they fail because the two module types do not exist.
- [ ] Add schemas, defaults, registry definitions, ensure helpers, and publisher preservation.
- [ ] Run targeted tests and confirm they pass.

### Task 2: Frontend modules and real inquiry submission

**Files:**
- Create: `components/products/EngineeringSupport.tsx`
- Create: `components/products/EngineeringSupport.module.css`
- Create: `components/products/ProductInquiry.tsx`
- Create: `components/products/ProductInquiry.module.css`
- Modify: `components/page-builder/renderers.tsx`
- Modify: `app/(site)/products/page.tsx`
- Test: `tests/unit/products/final-modules.test.tsx`
- Test: `tests/unit/products/final-modules-page-integration.test.tsx`

- [ ] Write failing rendering and submission tests for exact copy, responsive structure, visibility, endpoint payload, loading, success, and error behavior.
- [ ] Run targeted tests and confirm the failures describe missing modules.
- [ ] Implement the two responsive modules and wire the form to `/api/inquiry`.
- [ ] Run targeted tests and confirm they pass.

### Task 3: Unified Products page administration

**Files:**
- Create: `components/admin/pages/EngineeringSupportEditor.tsx`
- Create: `components/admin/pages/ProductInquiryEditor.tsx`
- Create: `app/admin/products-page/page.tsx`
- Modify: `components/admin/pages/PageBuilder.tsx`
- Modify: `components/admin/AdminSidebar.tsx`
- Modify: `app/admin/applications/page.tsx`
- Modify: `app/admin/production-solutions/page.tsx`
- Test: `tests/unit/products/final-modules-editors.test.tsx`
- Test: `tests/unit/admin/navigation.test.tsx`

- [ ] Write failing tests for editable module content, media-independent icon choices, Products page selection, and one consolidated navigation entry.
- [ ] Run targeted tests and confirm they fail.
- [ ] Implement editors and redirect legacy module routes to the unified Products editor.
- [ ] Run targeted tests and confirm they pass.

### Task 4: Visual QA, publication, and deployment

**Files:**
- Create: `design-qa.md`

- [ ] Run unit tests, integration tests, lint, typecheck, and production build.
- [ ] Capture desktop and mobile screenshots and compare them with both Word reference images.
- [ ] Fix all P0/P1/P2 differences and repeat the comparison until `design-qa.md` says `final result: passed`.
- [ ] Commit changes, push to production, wait for deployment checks, and verify the live Products and admin routes.
