# Products Complete Production Solutions Design

## Goal

Add the next `/products` module after Applications as a premium, editable showcase of six complete automated production solutions. The module must communicate ZYRON's whole-line integration capability, use the six supplied unannotated 1920 × 682 images, and recreate the supplied equipment callouts as responsive HTML/CSS/SVG overlays.

## Chosen approach

Use one dedicated `PRODUCT_PRODUCTION_SOLUTIONS` Page Builder node with a typed configuration document. A client carousel renders every published solution as an accessible tab panel, while only the active panel is visible. Each desktop annotation is a separate label with relative label, line-start, and equipment-target coordinates; the same data becomes a horizontally scrollable process list on mobile.

This is preferred to using annotated images because the raw machine imagery remains unchanged, callouts stay editable and responsive, and English/Chinese management fields can be stored without placing Chinese copy on the public page. A simple image carousel without independent annotations was rejected because it would not meet the positioning or CMS requirements. A new database table was rejected because the existing SitePage draft/publish JSON, media library, validation, permissions, preview, versioning, and cache invalidation already provide the required persistence safely.

## Placement and typography

- Render immediately after `ProductApplications` and before managed `AFTER_LEGACY` sections.
- Preserve all existing Products modules, homepage, navigation, and footer.
- Use the Applications module's hierarchy: 14px eyebrow, 60px desktop H2, and 21px supporting text.
- Default eyebrow: `04 / COMPLETE PRODUCTION SOLUTIONS`.
- H2: `Complete Production Solutions`.
- Subtitle: `Integrated Automation. Seamless Production. Greater Efficiency.`
- Supporting copy: `Explore our complete production solutions, integrating advanced machinery, intelligent handling and automated processes to streamline your manufacturing operations.`
- CTA: `Talk to Our Engineers` linking to `/contact`.

## Visual design

- White and light-silver industrial background with `#80C900` accents and `#595E66` callout labels.
- Maximum content width 1680px, 100–120px desktop section spacing, and restrained 4–6px radii.
- The 1920:682 production-line image is always shown with `object-fit: contain`, never stretched, cropped, recolored, or structurally altered.
- Each active slide shows a uniform white solution badge at top left, dark-grey annotation labels with green slashed leading accents, green connector lines, and hollow green equipment targets.
- Previous/next buttons sit inside the stage edges without covering equipment.
- Six numbered navigation tabs sit below the stage, with a clear green current state.
- CTA is presented beneath the navigation as a restrained industrial text link/button.

## Default solution order and assets

1. Automated Shearing Line Solution — `/products/production-solutions/automated-shearing-line.webp` — 6 steps.
2. Automated Bending Solution — `/products/production-solutions/automated-bending.webp` — 6 steps.
3. Automated Laser Cutting Solution — `/products/production-solutions/automated-laser-cutting.webp` — 10 steps.
4. Automated Plate Rolling & Welding Solution — `/products/production-solutions/automated-plate-rolling-welding.webp` — 8 steps.
5. Automated Stamping Solution — `/products/production-solutions/automated-stamping.webp` — 7 steps.
6. Automated Shredding Solution — `/products/production-solutions/automated-shredding.webp` — 8 steps.

The supplied annotated images remain reference-only and are not copied into public site assets. Default relative coordinates are measured from those references and may be fine-tuned in the CMS.

## Data model

Global settings include enabled state, English heading copy, CTA copy/link, autoplay switch, autoplay interval, animation switch, and appearance values for background, surfaces, text, accent, annotation colors, max width, spacing, radii, typography, and transition duration.

Each solution includes a stable ID, enabled state, `draft|published` status, order, number, English/Chinese title and description, navigation label, image, alt text, and an ordered annotation collection. Each annotation includes a stable ID, English/Chinese label, enabled state, order, label X/Y, line-start X/Y, and equipment-target X/Y, all stored as percentages from 0–100.

The public module renders English fields only. Chinese fields are retained for administration. Unsafe links, remote media paths, duplicate IDs, invalid coordinates, empty ALT, and out-of-range appearance values are rejected by Zod.

## Interaction and accessibility

- Default to the first published solution.
- Previous/next buttons and six navigation tabs update image, badge, description, and annotations together.
- Left/right arrow keys change slides when focus is within the carousel.
- Horizontal touch/pointer swipes change slides on mobile.
- Optional autoplay defaults to off; when enabled, it uses a 7000ms interval and pauses on hover or focus.
- Use semantic H2/H3, real buttons, tab/tab-panel semantics, meaningful ALT text, visible focus, live current-title announcement, and reduced-motion support.
- Keep all published slide copy in server-rendered HTML so search engines can read it.

## Responsive behavior

- Desktop: full-width stage, complete independent annotation layer, six-column navigation.
- Tablet: smaller labels and multi-line annotation text while preserving coordinate relationships.
- Mobile: preserve image aspect ratio and solution badge, hide dense connector overlays, show ordered process steps in a horizontally scrollable list, and make solution navigation horizontally scrollable.
- No fixed mobile height, overlap, image crop, or horizontal page overflow.

## CMS integration

- Add a dedicated `ProductionSolutionsEditor` to the existing Products Page Builder.
- Reuse `MediaAssetPicker`, PageService draft/publish/versioning, permissions, and live PageRenderer preview.
- Support global content and appearance editing; solution add/delete/duplicate/reorder/status; image selection; English/Chinese fields; ALT; marker add/delete/reorder/show/hide; numeric coordinate fields; and visual dragging of each label and equipment target.
- Add `/admin/production-solutions` as a permission-protected shortcut that opens the Products page builder with this node selected.
- Preserve valid customized production-solution content in the existing Products publication script.

## Acceptance

- Exactly six valid default solutions render in the required order and use only the unannotated source images.
- Annotation labels match the correct machines and share one design system across all slides.
- Typography matches the preceding Applications module.
- Carousel, tabs, keyboard control, touch swipe, pause behavior, mobile step lists, and reduced-motion behavior work.
- CMS changes persist in drafts and affect the public page only after publication.
- Existing Products modules and all other pages remain unchanged.
- Unit tests, integration tests, lint, type checking, production build, desktop/mobile browser checks, and design QA pass.
- A screenshot is shown to the user before deployment.
