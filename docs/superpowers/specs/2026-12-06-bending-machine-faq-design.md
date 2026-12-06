# Bending Machine FAQ Design

## Intent

Replace the generic Bending Machines FAQ content with the supplied six-category, 30-question Press Brake and Sheet Metal Folding Machine FAQ. Reuse the existing Shearing FAQ interaction and presentation so the two series pages remain structurally consistent.

## Goals

- Preserve the supplied English questions and answers exactly.
- Render six enabled categories with five enabled questions each.
- Reuse the existing category tabs, cross-category search, accordion, expand/collapse, responsive layout, accessibility behavior, server-rendered answers and FAQPage JSON-LD.
- Keep all FAQ headings, categories, items, links and CTA content editable in the existing category-page CMS.
- Add only verified product links and the existing `#machine-selector` calculator anchor.
- Provide an idempotent, production-gated publisher that updates only the Bending FAQ node.

## Non-goals

- Do not change the Shearing FAQ component or content.
- Do not redesign the shared FAQ UI.
- Do not change the Press Brake Tonnage Calculator or any unrelated Bending page module.
- Do not deploy this work as part of the paused calculator release.

## Approach

Use a dedicated `bending-faq-document` content factory, selected by the default category-page builder for `bending-machines`. A dedicated publisher replaces only the stable `category-faq` node content while preserving node order, style and every unrelated module. Existing shared schemas, public-content filtering, client interactions and SEO generation remain unchanged.

Verified internal targets are `/products/nc-hydraulic-press-brake`, `/products/electro-hydraulic-servo-cnc-press-brake`, `/products/hydraulic-sheet-metal-folding-machine`, `/contact?category=bending-machines`, `#machine-selector` and `#product-range`.

## Constraints

- Exactly six categories and 30 questions.
- Stable unique IDs for category, question, accordion and JSON-LD output.
- No private `internalNote` content in the public component.
- Back-office persistence remains the existing authenticated SitePage versioning workflow.
- Production publication remains closed unless the exact one-time Bending FAQ release gate is present.
