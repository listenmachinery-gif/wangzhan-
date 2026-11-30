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

final result: passed
