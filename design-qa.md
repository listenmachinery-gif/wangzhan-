# Category pages design QA

Date: 2026-12-01

## Scope

- Shared 12-module category template across all eight product category routes.
- Public category interactions: sticky navigation, product details, quote context, stories tabs and filters, FAQ and inquiry form.
- Admin workflow: device preview, structured editing, duplicate, reorder, draft isolation, publish and rollback.

## Viewports verified

| Viewport | Result | Screenshot |
| --- | --- | --- |
| 1920 × 1080 | Pass | `.playwright/screenshots/category-pages/desktop-1920.png` |
| 1440 × 900 | Pass | `.playwright/screenshots/category-pages/desktop-1440.png` |
| 1280 × 800 | Pass | `.playwright/screenshots/category-pages/desktop-1280.png` |
| 768 × 1024 | Pass | `.playwright/screenshots/category-pages/tablet-768.png` |
| 390 × 844 | Pass | `.playwright/screenshots/category-pages/mobile-390.png` |

## Visual checks

- No horizontal overflow at the five target widths.
- Hero media remains contained and does not overlap the heading or actions.
- Product, industry, tooling and resource cards change from grid to single-column layouts without clipping.
- Selection tables remain readable on narrow screens.
- Sticky category navigation remains horizontally scrollable on mobile.
- Inquiry fields, footer content and global floating controls remain inside the viewport.
- No open P0, P1 or P2 visual defects were found in the final captures.

## Interaction checks

- All eight category routes render through the shared template.
- Product cards expose an independent quote action while the details link remains navigable.
- Quote actions transfer the selected product and category context to the inquiry form.
- Global delivery tabs, country search, country/equipment filters and pagination work with honest empty states.
- FAQ expand/collapse and expand-all controls work with keyboard-accessible buttons.
- Admin draft changes are isolated from the public page until publication.
- Publish and rollback preserve version history and restore the prior public document.

## Reference comparison limitation

The requested HARSLE reference URL was inspected for hierarchy and content structure. Its security verification blocked automated screenshot capture at every target viewport, so a literal pixel-overlay comparison was not possible. The implementation was therefore checked against the documented semantic hierarchy and the configurable ZYRON visual baseline in `docs/category-page-reference.md`; no pixel-perfect claim is made.
