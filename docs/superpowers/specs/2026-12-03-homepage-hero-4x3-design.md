# Homepage Hero 4:3 Design

## Intent

Recompose the existing CMS-managed homepage hero as a 4:3 stage that reads as a 1920×1440 canvas at a 1920px desktop width. The headline content sits above the centered machine artwork, while the primary action sits below it.

## Constraints

- Keep all existing `HOME_HERO` content fields and CMS editing behavior.
- Display the complete machine artwork without cropping.
- Remove the current dark gradient mask; the source artwork and stage background provide the visual backdrop.
- Keep the eyebrow, title, description, and primary action accessible and server rendered.
- Preserve a usable single-column mobile layout without horizontal overflow.

## Approach

Use one responsive 4:3 stage with the image centered via `object-contain`. Position the copy in a top zone and the CTA in a separate bottom zone. On narrow screens, keep the same visual order with a taller minimum stage so copy and controls remain readable.

