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

---

# Featured Machines — visual QA

Reference: `/Users/zhangmingwei/Desktop/5b239ca4-b367-460c-a02a-94118ff4c96d.png`

## Tested viewports

| Viewport | Layout | Measured cards | Horizontal overflow |
| --- | --- | --- | --- |
| 1920 × 1200 | 56/44 asymmetric Bento | 883 × 640; 693 × 308; 693 × 308 | 0 px |
| 1024 × 1366 | Primary above, two secondary cards side by side | 976 × 635; 476 × 308; 476 × 308 | 0 px |
| 390 × 844 | Single column, image before copy | 358 × 571; 358 × 542; 358 × 542 | 0 px |

## Visual checks

- PASS — Products page first module remains unchanged and Featured Machines follows it.
- PASS — The module uses a dedicated clean industrial studio background reconstructed from the approved reference direction.
- PASS — Each machine card uses a separate clean wall-and-floor studio background with a restrained horizon and reflection zone.
- PASS — Header hierarchy, spacing, light industrial background, and asymmetric card system match the approved reference direction.
- PASS — All three user-supplied machine images preserve their original aspect ratio with `object-fit: contain`.
- PASS — No machine is cropped at desktop, tablet, or mobile breakpoints.
- PASS — Product copy and equipment images do not overlap.
- PASS — Mobile cards show the complete machine image before technical label, title, description, and action.
- PASS — Hover, focus, reveal motion, and reduced-motion behavior do not shift layout.
- PASS — Whole cards and the top action are semantic links with visible keyboard focus.
- PASS — Module has no horizontal overflow at the tested breakpoints.

## Captures

- `.superpowers/sdd/2026-11-29-featured-machines/desktop-featured-machines.png`
- `.superpowers/sdd/2026-11-29-featured-machines/tablet-featured-machines.png`
- `.superpowers/sdd/2026-11-29-featured-machines/mobile-featured-machines.png`
- `.superpowers/sdd/2026-11-29-featured-machines/desktop-featured-machines-studio-background.png`
- `.superpowers/sdd/2026-11-29-featured-machines/tablet-featured-machines-studio-background.png`
- `.superpowers/sdd/2026-11-29-featured-machines/mobile-featured-machines-studio-background.png`

Result: PASS

---

# Products Applications — visual QA

Reference: `/Users/zhangmingwei/Desktop/未命名文件夹/bf45b6e8-a03e-414c-85a8-92b162d31c51.png` (1717 × 916)

Implementation capture: `artifacts/applications-desktop.png` (1717 × 1407, captured at a 1717 × 1050 viewport)

Normalized side-by-side comparison: `artifacts/applications-comparison.png`

Mobile capture: `artifacts/applications-mobile.png` (390 × 2465, captured at a 390 × 844 viewport)

## Comparison history

### Pass 1

- The first crop left an abrupt edge between the metal header image and the dark module background.
- The initial card ratio made the six-card grid visually taller than the reference.
- Mobile title contrast was weaker over the metal background.

### Pass 2 fixes

- Rebuilt the header crop with a transparent fade so the steel texture blends into the module background.
- Tightened the card image ratio and information rail while preserving readable English descriptions.
- Increased the mobile background overlay to keep the heading legible without flattening the metal texture.
- Removed all Chinese copy while retaining the reference hierarchy and industrial visual language.

## Functional and visual checks

- PASS — six application cards render on desktop and mobile.
- PASS — the desktop grid is three columns by two rows; tablet and mobile collapse without horizontal overflow.
- PASS — all user-provided images remain proportional and are framed consistently.
- PASS — section typography follows the established Products-page scale and does not introduce another H1.
- PASS — whole cards are semantic links with a visible keyboard focus state and pointer hover behavior.
- PASS — all six links resolve to existing product-series routes.
- PASS — no browser console or runtime errors were recorded in desktop or mobile capture runs.
- PASS — English-only public-facing copy is rendered.
- PASS — CMS fields cover section copy, appearance, images, alt text, card order, enable state, destinations, focal point, and image scale.
- PASS — no remaining P0, P1, or P2 visual issues were found.

Result: PASS

---

# Complete Production Solutions — Design QA

## Reference and implementation

- Supplied layout references: the six annotated production-line PNG files in `/Users/zhangmingwei/Desktop/外贸独立站图片素材/第三模块图片/`.
- Public assets: the six unannotated 1920 × 682 source images, converted without cropping to WebP in `public/products/production-solutions/`.
- Desktop screenshot: `/Users/zhangmingwei/.codex/visualizations/2026/11/14/01a1d9f5-6fe8-7d23-861e-24764e9c9ebb/production-solutions-desktop.png` at a 1920 × 1200 viewport.
- Mobile screenshot: `/Users/zhangmingwei/.codex/visualizations/2026/11/14/01a1d9f5-6fe8-7d23-861e-24764e9c9ebb/production-solutions-mobile.png` at a 390 × 844 viewport.
- Reference comparison: `/tmp/production-solutions-reference-comparison.png`.

## Visual checks

- The heading scale matches the preceding Applications module defaults: 14 px eyebrow, 60 px desktop H2, and 21 px supporting copy.
- All six production-line images retain their complete 1920:682 composition with `object-fit: contain`; no equipment is cropped.
- Desktop callouts use independent HTML labels, SVG connectors, and hollow target markers aligned to equipment positions.
- Final automated geometry measurement across all six slides: 45 labels, 0 overlapping label pairs, and 0 labels outside the image stage.
- Dense laser, rolling/welding, and shredding label sets switch to compact label widths without losing equipment targets.
- Mobile hides dense desktop callouts and presents the active solution's process steps as a horizontal list with no page-level horizontal overflow.
- Background, border, typography, accent, spacing, image, copy, solution order, and annotation coordinates are editable in the existing Page Builder.

## Interaction and accessibility checks

- Six tabs, previous/next buttons, left/right keyboard navigation, and horizontal touch swipe all change the synchronized image, title, copy, process markers, and process list.
- Autoplay is optional and pauses on hover or focus.
- Focus states, semantic tabs/panels, H2/H3 hierarchy, image ALT text, and reduced-motion support are present.
- Browser console and page error capture: 0 errors.
- Mobile swipe proof: solution 01 advanced to solution 02.

## Automated verification

- Focused Production Solutions tests: 30 passed.
- Full unit suite: 140 files, 809 tests passed.
- Full integration suite: 178 files, 1039 tests passed.
- ESLint: passed.
- TypeScript: passed.
- Production build: passed.
- Deployment-size audit: passed; no exact duplicate public assets found.

Final result: PASS

---

# Products Final Modules — Design QA

## Reference and implementation

- Source document: `/Users/zhangmingwei/Desktop/参考图.docx`.
- Extracted Engineering & Support reference: `/tmp/zyron-products-ref-image1.png` (1268 × 634).
- Extracted Product Inquiry reference: `/tmp/zyron-products-ref-image2.png` (1267 × 845).
- Desktop implementation captures: `products-engineering-support-desktop-final.png` (1440 × 702) and `products-inquiry-desktop-final.png` (1440 × 1011).
- Mobile implementation captures: `products-engineering-support-mobile-final.png` and `products-inquiry-mobile-final.png` at a 390 px viewport.
- Normalized comparisons: `engineering-support-comparison.png` and `product-inquiry-comparison.png` in `/Users/zhangmingwei/.codex/visualizations/2026/11/14/01a1d9f5-6fe8-7d23-861e-24764e9c9ebb/`.

## Iteration history

1. The first Engineering & Support pass was visually too tall because the section padding, service introduction height, and bullet spacing compounded vertically.
2. The section was compacted while preserving the established 60 px Products-page H2 scale. Its normalized height is now within 3% of the supplied reference.
3. The inquiry section's excessive outer padding was reduced while retaining the complete supplied copy and a production-ready form.
4. Desktop and mobile captures were repeated after the spacing adjustments.

## Visual and functional checks

- PASS — both modules render after Complete Production Solutions without modifying the earlier Products modules.
- PASS — heading scale and hierarchy follow the preceding Products module.
- PASS — Engineering & Support retains the supplied four-column desktop composition and collapses to a clear single column on mobile.
- PASS — the light industrial background is a raster asset, with no CSS-drawn substitute artwork.
- PASS — the inquiry module follows the supplied two-column desktop composition and stacks content before the form on mobile.
- PASS — the form uses semantic labels, visible focus states, required-field validation, loading/success/error states, and the existing inquiry endpoint.
- PASS — no page-level horizontal overflow at 1440 px or 390 px.
- PASS — desktop and mobile browser capture recorded zero console errors.
- PASS — public-facing copy remains English-only.
- PASS — all module copy, service rows, field labels/options, colors, sizing, visibility, and ordering are editable inside the unified Products page editor.
- PASS — legacy standalone Applications and Production Solutions admin routes redirect to the unified Products page editor.
- PASS — no remaining P0, P1, or P2 visual issues were found.

Final result: PASS
