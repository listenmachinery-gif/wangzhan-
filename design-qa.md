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
