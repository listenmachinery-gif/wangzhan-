# Bending Machines smart selector — press-brake tonnage calculator QA

Date: 2026-12-06

## Functional checks

- The Bending Machines SMART MACHINE SELECTOR renders the real tonnage calculator while the other category selectors keep their existing behavior.
- Metric and imperial units, ten materials, custom tensile strength, bending method, sheet thickness, bending length, V-die selection and custom die width all participate in the calculation.
- The verified 3 mm mild-steel example (450 MPa, 1000 mm, V24, air bending) returns 239.625 kN, 24.43 metric tons, 26.93 US tons, 3.84 mm estimated inside radius and 18.72 mm minimum flange.
- Safety margin changes are constrained by the editable CMS minimum and maximum, including values restored from a shared URL.
- Copy result, copy link, reset and print actions expose user feedback and preserve keyboard focus behavior.
- The initial server HTML contains the calculator education and FAQ content; JSON-LD safely serializes editable CMS copy.

## Visual checks

- Local rendered checks at 1440 px and 390 px confirmed the input panel, results panel, recommendation and engineering notes remain readable without horizontal overflow.
- The input panel uses the specified light industrial gray, while results retain the restrained ZYRON green and graphite hierarchy.
- Print mode is scoped to this calculator only and includes a compact input summary plus calculated results.
- The module content and limits remain editable in the existing category-page manager.

Final result: passed

---

# Shearing Machines overview — updated mechanism diagram QA

Date: 2026-12-06

- Supplied diagram: `/Users/zhangmingwei/Downloads/guillotine-vs-swing-beam-shear-cutting-mechanism.png`
- Annotation reference: `/Users/zhangmingwei/Desktop/42bf8f08-e5ab-468f-9313-192dd22ca062.png`

## Visual checks

- The new supplied diagram is used without cropping or distortion and is centered horizontally and vertically in the right Overview column.
- Top Blade, Plate, Bottom Blade and Blade Gap labels reproduce the reference wording and percentage positions for both mechanisms.
- The footer captions are `Guillotine` and `Swing beam shear`; both use the same compact caption scale as the Bending overview and remain on one line.
- Desktop and mobile rendered checks keep every annotation inside the image stage and report no page-level horizontal overflow.
- The existing Shearing Overview heading and paragraphs are preserved; the publication transform changes only the diagram presentation fields.

Final result: passed

---

# Bending Machines comparison — two-table QA

Date: 2026-12-05

- Table content source: `/Users/zhangmingwei/Downloads/Hydraulic Press Brakes.docx`
- Desktop evidence: `.playwright/screenshots/bending-comparison/desktop-final.png`
- Mobile evidence: `.playwright/screenshots/bending-comparison/mobile-final.png`

## Visual checks

- The MACHINE COMPARISON module contains two independent tables; the hydraulic press-brake table and sheet-metal folding-machine table are not merged.
- Both supplied table titles, all headers, all six data rows per table and every supplied cell value are preserved.
- Both tables reuse the established comparison styling: graphite corner header, ZYRON green product headers, gray row labels, alternating gray-white data rows, fine borders and restrained shadows.
- At 1440 px both complete tables fit the available desktop width without horizontal scrolling.
- At 390 px each table has its own horizontal scroller, while the page itself reports zero horizontal overflow.
- Both table structures and every cell remain editable in the category-page manager.

Final result: passed

---

# Bending Machines product range — content and layout QA

Date: 2026-12-05

- Card-copy source: `/Users/zhangmingwei/Desktop/Electro.docx`
- Layout reference: `https://www.zyroncnc.com/products/series/shearing-machines#product-range`
- Desktop evidence: `.playwright/screenshots/bending-product-range/desktop-final.png`
- Mobile evidence: `.playwright/screenshots/bending-product-range/mobile-final.png`

## Visual checks

- The seven cards belong only to the Bending Machines PRODUCT RANGE; the Shearing Machines page remains unchanged and serves only as the layout reference.
- The seven model badges are `WE67K`, `WC67K`, `WC67Y`, `HWS`, `DWS`, `QWS` and `WS` in card order.
- Each card uses the matching title, positioning statement, full description, three feature points and details label from `Electro.docx`.
- Existing product images, product links and quote actions are preserved, while all updated fields remain editable in the category-page manager.
- Desktop and mobile both render seven cards and seven complete machine images. Browser checks reported no console errors and zero horizontal overflow.

Final result: passed

---

# Bending Machines overview — reference-image QA

Date: 2026-12-05

- Supplied clean diagram: `/Users/zhangmingwei/Downloads/press-brake-vs-sheet-metal-folding-machine.png`
- Annotation-position reference: `/Users/zhangmingwei/Desktop/外贸独立站图片素材/下载 (1).png`
- Desktop evidence: `.playwright/screenshots/bending-overview/desktop-v2.png`
- Mobile evidence: `.playwright/screenshots/bending-overview/mobile-v2.png`

## Visual checks

- The supplied 1774 × 887 diagram is used without cropping or distortion.
- Nine editable HTML labels reproduce the reference wording and reference-image percentage positions, including the two-line “Folding Direction” callout.
- The footer captions are “Press Brake” and “Sheet Metal Folding Machine”; both use the dedicated compact size and stay on one line inside the dark footer bands at desktop and mobile widths.
- The right diagram uses the centered presentation setting and remains horizontally and vertically centered in its Overview column.
- Desktop and mobile measurements reported no horizontal overflow; every annotation remained inside the diagram stage.
- The existing Overview heading and paragraphs are preserved by the publication transform.

Final result: passed

---

# Shearing Machines overview — reference-image QA

Date: 2026-12-02

- Layout reference: `/Users/zhangmingwei/Desktop/3e74a3bf-fc1f-4d91-9752-38ec62b2934d.png`
- Annotation reference: `/Users/zhangmingwei/Desktop/42bf8f08-e5ab-468f-9313-192dd22ca062.png`
- Supplied diagram base: `/Users/zhangmingwei/Desktop/d281bba0-289a-44cb-b149-9f9ca5fe09b7.png`
- Final desktop evidence: `.playwright/screenshots/shearing-overview/desktop-1672-final.png`
- Final tablet evidence: `.playwright/screenshots/shearing-overview/tablet-768-final.png`
- Final mobile evidence: `.playwright/screenshots/shearing-overview/mobile-390-final.png`

## Visual checks

- The module follows the reference's left-copy/right-diagram composition and reuses the established category hero typography scale.
- Body paragraphs use regular font weight throughout, per the final content direction.
- The diagram's outer white canvas has been removed. Only the two white card interiors, rounded edges, tight shadows, dark footer bands and green accents remain visible.
- All ten labels are live HTML overlays and remain editable in the category page editor; none of the label text is baked into the image.
- Desktop, tablet and mobile captures reported no console errors and no horizontal overflow.

final result: passed

---

# Shearing Machines hero — reference-image QA

Date: 2026-12-02

- Source visual truth: `/Users/zhangmingwei/Downloads/6fc5b9af-6fb7-4b1d-ae45-96c5da5600e9.png`
- Supplied machine asset: `/Users/zhangmingwei/Desktop/外贸独立站图片素材/导航图片/hydraulic-guillotine-shearing-machine.png`
- Final desktop implementation: `.playwright/screenshots/shearing-hero/desktop-reference.png`
- Final tablet implementation: `.playwright/screenshots/shearing-hero/tablet-768.png`
- Final mobile implementation: `.playwright/screenshots/shearing-hero/mobile-390.png`
- Side-by-side evidence: `.playwright/screenshots/shearing-hero/design-qa-comparison-final.png`
- Comparison viewport: 1717 × 916 CSS px, device scale factor 1.
- Source pixels: 1717 × 916. Implementation hero pixels: 1717 × 840; the remaining 76 px were normalized with the following page background in the comparison canvas.
- State: initial, no hover; analytics consent dismissed. The global chat launcher remains visible because it is an existing site control outside this module.

## Full-view comparison

- Fonts and typography: the desktop H1 resolves to 54 px / 56.16 px, keeps the same two-line hierarchy as the reference, and uses the Products hero's bold display scale. Eyebrow, body copy, buttons, category labels and the closing emphasis preserve the reference hierarchy.
- Spacing and layout rhythm: the final desktop uses a 52/48 text-to-machine split, a 1600 px content maximum, and an 840 px hero. The machine is visually grounded on the existing studio floor; content and machine do not overlap.
- Colors and visual tokens: white copy, ZYRON green emphasis, charcoal studio background and restrained outlines match the supplied direction and existing Products page tokens.
- Image quality and asset fidelity: the user-supplied 1536 × 1024 RGBA machine PNG is rendered with `object-fit: contain`, without structural distortion. The existing industrial studio background supplies a real wall/floor plane rather than a placeholder.
- Copy and content: all supplied English copy, two CTAs, Manual/Electric/Hydraulic labels and the closing range statement are preserved exactly.

## Focused comparison

- Title region: the first pass wrapped the H1 across four lines (P1). The copy column was widened and the display size was recalibrated to 54 px, producing the reference's two-line composition.
- Machine region: the second pass placed the machine too low and too small (P2). The final asset is scaled and shifted upward while retaining its full height and a grounded floor relationship.
- Final placement refinement: the desktop machine was shifted 3% to the right and reduced from 1.16× to 1.08×. Alpha-bound inspection and 1280/1717/1920 px captures confirm that the complete machine remains visible, including the far-right support, with no copy overlap.
- Responsive region: 768 px and 390 px captures use a stacked layout, keep the full machine visible, and measured zero horizontal overflow.

## Interaction and browser checks

- Both hero CTAs are real links. `EXPLORE OUR MACHINES` updates the hash to `#product-range`; `TALK TO AN ENGINEER` updates it to `#selection-guide`.
- Desktop, tablet and mobile browser captures reported no console or page errors.
- Final evidence: `.playwright/screenshots/shearing-hero/final-desktop-1717.png`, `final-desktop-1920.png`, `final-desktop-1280.png`, `final-tablet-768.png`, and `final-mobile-390.png`.
- Measured document widths equal their viewports at 1920, 1717, 1280, 768 and 390 px.
- No P0, P1 or P2 differences remain. The different machine perspective and exact floor reflection are intrinsic to the user-supplied asset and are accepted source-material differences.

final result: passed

---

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

# Hydraulic Guillotine Product Detail — Design QA

Date: 2026-12-08

## Reference and viewport review

- The nine supplied hydraulic-guillotine reference screens were used for the module hierarchy, industrial background, typography, cards, table, and inquiry composition.
- Desktop viewport reviewed at 1440 × 1000.
- Mobile viewport reviewed at 390 × 844.

## Verification

- PASS — the eight modules follow the sticky-navigation order.
- PASS — Core Advantages, Material Versatility, and Technical Specifications do not include a decorative machine image in the section heading.
- PASS — the page has no horizontal overflow at either reviewed viewport.
- PASS — machine, material, option, and application media load correctly.
- PASS — section copy and configurable media, including material images and alt text, are editable through the page editor.
- PASS — the existing technical specification rows remain sourced from the product record.
- PASS — temporary option and application imagery is isolated as editable CMS content for later replacement.

final result: passed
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

---

# Applications Stage 3 Design QA

Date: 2026-12-07

## Reference targets

Six approved Stage 1 mockups were used only as visual references. They remain in the private review workspace and were not copied into the website public assets.

## Verification matrix

| Template | Desktop | Mobile | Status |
| --- | --- | --- | --- |
| Applications hub | 1440px captured | 390px captured | Passed |
| Industry directory | 1440px captured | 390px captured | Passed |
| Industry detail | 1440px captured | 390px captured | Passed |
| Product application | 1440px captured | 390px captured | Passed |
| Process detail | 1440px captured | 390px captured | Passed |
| Solution detail | 1440px captured | 390px captured | Passed |

## Review criteria

- Brand green #80C900 and brand gray #595E66
- Swiss-industrial hierarchy, generous spacing, precise rules and restrained shadows
- No review raster embedded in the live site
- No horizontal overflow at mobile widths
- Server-rendered titles, descriptions, process content and FAQ text
- Verified/candidate equipment distinction remains explicit

All six templates returned HTTP 200 with exactly one H1 at 390px, 768px and 1440px. Automated layout measurements reported zero horizontal overflow at all three widths. Desktop and mobile full-page captures were inspected against the approved hierarchy, spacing, industrial palette and content-density targets. The temporary QA captures were kept outside /public and are not part of the deployment.

Final result: PASS

---

# Hydraulic Guillotine Product Details Grid — Design QA

Date: 2026-12-08

## Reference

- XPENG L05 “精致好用的设计” section inspected at 1440 px: centered heading, generous white space, 16:9 image cards, 32 px desktop gutters, and restrained image zoom.
- ZYRON adaptation uses three columns and two rows as requested, with a single compact caption strip anchored to the bottom edge of each image.

## Verification

- PASS — Product Details appears before Core Advantages in both document and sticky navigation order.
- PASS — exactly six CMS-backed cards render at desktop and mobile widths.
- PASS — desktop uses three columns by two rows; tablet uses two columns; mobile uses one column.
- PASS — all images retain a 16:9 presentation; the only overlay is one narrow caption-height strip at the bottom edge.
- PASS — each card shows one bold white single-line title with truncation protection; descriptions remain editable in CMS data but are intentionally hidden on the storefront.
- PASS — measured horizontal overflow is 0 px at 1440 px and 390 px.
- PASS — all other product-detail modules retain their existing order and content.

final result: passed
