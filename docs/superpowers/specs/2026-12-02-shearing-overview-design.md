# Shearing Overview Design

## Intent

Rebuild the Shearing Machines `OVERVIEW` module from the three supplied references: use the first image for the section composition, the second image for annotation placement, and the third image as the final diagram artwork. Keep the module visually consistent with the first hero module and make its copy, image, annotation text, and annotation positions editable in the existing category-page admin editor.

## Goals

- Render a light, premium two-column overview with the eyebrow, large title, two English paragraphs, and the full two-card diagram.
- Preserve the supplied third image without cropping or distortion.
- Overlay editable HTML labels at the positions shown in the second reference.
- Keep all overview body paragraphs at a consistent regular font weight; do not bold phrases inside the body copy.
- Keep headings semantic and preserve the sticky `Overview` anchor.
- Make the new fields available inside the existing Shearing Machines category-page editor and preserve draft/publish isolation.
- Keep all other category pages and modules unchanged.

## Non-goals

- Do not redesign the hero, product range, sticky navigation, or other category modules.
- Do not add a separate admin menu or duplicate page editor.
- Do not draw or regenerate the supplied industrial diagrams.
- Do not publish or deploy until separately requested.

## Constraints

- Next.js `Image` must render the supplied 1774 × 887 PNG with `object-fit: contain`.
- Desktop typography follows the hero scale: 15 px eyebrow, up to 54 px title, and 18 px body copy.
- Mobile must preserve the complete diagram and must not create document-level horizontal overflow.
- All schema additions must have safe defaults so existing category documents remain valid.

## Approaches considered

1. Bake the text into a new raster image. This would closely resemble the reference but would make labels inaccessible and uneditable.
2. Split the supplied image into multiple crops. This would improve mobile label size but would alter the supplied image and introduce crop maintenance.
3. **Chosen:** keep the supplied third image intact and add percentage-positioned HTML annotations over it. This preserves the artwork, supports responsive scaling, accessibility, and CMS editing, and follows the existing page-builder model.

## Architecture

- Extend `CATEGORY_OVERVIEW` content with a layout mode and typed diagram annotations.
- Add a narrowly scoped legacy upgrade helper so the currently published Shearing overview receives the new default copy and diagram until it is saved through the admin editor; intentional later edits remain authoritative.
- Render the new layout only when `layout === "SHEARING_DIAGRAM"`.
- Reuse the existing generic category module editor, adding friendly labels and controlled selects for the new fields.
- Store the supplied diagram under `public/products/shearing/overview/`.

## Acceptance

- The desktop composition visibly follows reference image 1.
- Annotation positions follow reference image 2 and the artwork is reference image 3.
- `Guillotine`, `Swing beam shear`, `Top Blade`, `Plate`, `Bottom Blade`, and `Blade Gap` render as editable HTML text.
- The admin editor exposes image selection, text, X/Y positions, alignment, and annotation type.
- Existing category documents parse, save, preview, publish, and render without regression.

