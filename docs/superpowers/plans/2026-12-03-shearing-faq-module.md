# Shearing Machine FAQ Module Implementation Plan

**Goal:** Add the supplied editable 6-category/30-question FAQ beneath Smart Machine Selector without changing other page content.

**Spec:** `docs/superpowers/specs/2026-12-03-shearing-faq-module-design.md`

## Tasks

1. Add failing unit tests for exact JSON import, 6/30 counts, private notes, insertion order and idempotency.
2. Extend the FAQ schema with grouped categories, keywords, related links, enabled states, CTA settings and legacy-content upgrade support.
3. Add the supplied JSON and a reusable shearing FAQ document factory/insertion helper.
4. Build the server-rendered FAQ section and accessible interactive explorer with search, topic navigation, multi-open accordion, expand/collapse all and CTA links.
5. Extend the Page Builder editor labels/templates so categories and questions can be added, edited, deleted, enabled and reordered.
6. Update FAQPage structured data for grouped enabled FAQs while excluding administrator-only notes.
7. Add an idempotent production publication gate/script and wire it into the existing Vercel build flow.
8. Update focused unit/E2E coverage, then run typecheck, lint, production build and responsive verification.
