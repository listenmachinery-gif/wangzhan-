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
