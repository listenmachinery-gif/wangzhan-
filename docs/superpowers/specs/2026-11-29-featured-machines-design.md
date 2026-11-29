# ZYRON Products Featured Machines — Design Specification

**Date:** 2026-11-29  
**Status:** Proposed  
**Target page:** `/products`  
**Admin entry:** Products page editor → Featured Machines

## 1. Objective and boundaries

Add a new, reusable `Featured Machines` module immediately after the existing first interactive module on the Products page. The homepage, global navigation, footer, and all behavior and visuals of the existing Products first module remain unchanged.

The module must reproduce the supplied reference composition: a light industrial showroom background, a large left flagship card, two stacked right cards, large authentic machine imagery, restrained typography, and ZYRON green accents. It must use ZYRON-owned machine assets and real published product links only.

## 2. Architecture decision

The module will extend the existing page-builder system with a new node type: `FEATURED_MACHINES`.

This approach reuses:

- `SitePage` and `PageVersion` for persisted draft and published content;
- the existing page editor, authentication, authorization, and validation;
- the existing media library and media-reference tracking;
- the current preview devices and draft preview route;
- the current publish, rollback, cache invalidation, and `/products` revalidation flow;
- the existing Product records as the only product source of truth.

No new product table or duplicate product data will be introduced. No destructive migration is required. Featured copy and imagery are presentation overrides stored inside the page-builder node; they never update the associated Product record.

## 3. Frontend placement and rendering

`app/(site)/products/page.tsx` will continue rendering the existing first module exactly as it does today. It will locate the published `FEATURED_MACHINES` node separately and render it directly after the first module, making the module the Products page's second section regardless of other managed-section placements.

The renderer will be server-rendered so headings, descriptions, links, and image alternative text are present in the initial HTML. The module will render only when enabled and published.

Associated products are resolved from the existing Product table. A card is omitted when its associated product is missing, unpublished, or has no safe destination. An optional custom link is accepted only when it passes the project's existing link-safety rules; otherwise the real published product route is used.

## 4. Visual design

### Section header

- Background: `#F5F6F7` by default, with an optional admin-managed image or gradient overlay.
- Maximum content width: `1600px`.
- Desktop vertical padding: `112px` by default.
- Eyebrow: green horizontal rule followed by `FEATURED MACHINES`.
- H2: `Built for Performance.` using the same responsive type rhythm as the preceding Products module, with a default desktop size of `60px`.
- Supporting copy: `Engineered for precision, productivity and demanding industrial applications.`
- Right-aligned link: `Explore All Machines`, anchored to the existing product browsing area using a valid in-page target.

### Bento layout

- Desktop: two columns at `56% / 44%`, `24px` gap.
- Left flagship card: `640px` default height.
- Right column: two `308px` cards with a `24px` vertical gap.
- Tablet: flagship card above; two secondary cards may sit side-by-side when space allows.
- Mobile: one column; image first, followed by label, H3, description, and action. Heights become content-driven and no horizontal overflow is allowed.

Cards use a restrained `4–6px` radius, subtle border separation, no heavy shadow, and a light grey industrial background matching the reference. Machine imagery uses `object-fit: contain`; no machine body may be cropped, stretched, recolored, or structurally altered.

### Default cards

1. **01 / PRECISION BENDING**  
   `Electro-Hydraulic Servo CNC Press Brake`  
   `High-precision bending with advanced servo control and reliable performance.`

2. **02 / PRECISION CUTTING**  
   `Fiber Laser Cutting Machine`  
   `Efficient and accurate cutting for modern sheet metal manufacturing.`

3. **03 / HEAVY-DUTY FORMING**  
   `Hydraulic Four-Roll Plate Rolling Machine`  
   `Controlled plate rolling for demanding industrial forming applications.`

All cards use `Discover Machine` by default and link to the associated published product page.

### Image sources

The default module uses the provided ZYRON transparent-background assets:

- `PRESS BRAKES.png`
- `LASER CUTTING MACHINES.png`
- `PLATE ROLLING MACHINES.png`

These assets will be copied into the site's managed public asset area with stable, URL-safe filenames. Each card stores independent desktop and mobile scale, horizontal offset, and vertical offset values. All transform values are clamped to safe ranges by the schema and editor controls.

## 5. Interaction and accessibility

- Each complete card is one semantic link to its associated product.
- Keyboard focus is clearly visible and follows the visual card boundary.
- H2 is used for the section title and H3 for each product name; no new H1 is introduced.
- Default ALT text matches the approved product-specific descriptions.
- Hover changes are limited to image scale `1.035`, slight card brightening, and green number/arrow accents.
- Motion defaults to `360ms` and causes no layout shift.
- `prefers-reduced-motion` disables transform and reveal animations.
- A global module setting can disable all non-essential animation.
- The entrance reveal uses a small opacity/translate transition and never hides content from assistive technology.

## 6. Configuration model

The new node schema will contain four groups.

### General

- enabled state and module order;
- eyebrow, title, subtitle;
- top-link label and target;
- animation enabled state.

### Appearance

- section background color, optional media asset, and optional safe gradient;
- max width, vertical padding, gap, desktop column ratio;
- primary and secondary card heights;
- card background and radius;
- font family selection from project-approved fonts;
- heading, label, description, and action typography;
- accent color and action style;
- hover duration.

Numeric and color values receive documented defaults and safe min/max validation. Invalid legacy or manually edited values fall back to defaults instead of breaking the page.

### Featured machine slots

Exactly three presentation slots are supported so additional records cannot break the approved layout. Each slot includes:

- stable slot ID, associated Product ID, enabled state, order, and placement;
- display number, technical label, optional name and description overrides;
- desktop image and optional mobile image;
- ALT text;
- independent desktop/mobile scale and X/Y offsets;
- optional card background override;
- action label and optional safe custom link;
- per-card animation enabled state.

Slots can be reordered by drag controls and any slot can be promoted to the flagship position. The editor reads the linked product's name, image, and route as fallbacks without changing that Product.

### Publishing metadata

Draft/published separation and version history remain handled by `SitePage` and `PageVersion`; the node does not create a parallel publishing system.

## 7. Admin experience

The existing Products page editor will gain a dedicated `Featured Machines` editor panel with:

- general and appearance sections;
- three sortable machine panels;
- searchable selection from published Products;
- current product fallback preview;
- media library selection, upload, replacement, and live image preview;
- ALT and positioning controls;
- enable/disable and promote-to-featured actions;
- reset-to-approved-defaults action.

The existing page-builder toolbar continues providing desktop, tablet, and mobile previews plus Save Draft and Save & Publish. The editor will label clearly that display overrides do not modify the underlying product record.

## 8. Validation, failure handling, and compatibility

- Existing page-builder validation rejects malformed configuration before saving.
- Missing media falls back to a neutral placeholder; no third-party machinery is loaded.
- Missing or unpublished products suppress unsafe public links/cards.
- Existing Products pages without this node continue to render normally.
- The default node is inserted only when absent; existing admin changes are preserved.
- Media references are included in existing usage tracking so in-use assets are protected.
- The module uses the existing image optimization component and supports PNG/WebP.

## 9. Testing and visual acceptance

Automated coverage will include:

- schema defaults, bounds, and malformed-input fallback;
- product resolution and unpublished-product suppression;
- safe custom-link and product-route behavior;
- semantic H2/H3 structure, ALT text, whole-card links, and reduced-motion CSS;
- admin editor field updates, ordering, promotion, media selection, and reset;
- page placement directly after the unchanged first module;
- draft/publish persistence using the existing page-service flow.

The project lint, type check, relevant unit tests, and production build must pass. Final visual QA will compare desktop, tablet, and mobile screenshots against the supplied reference. A `design-qa.md` report will record any differences and the final passed state.

## 10. Delivery boundary

The completed work will be run locally and shown with desktop and mobile screenshots first. Production deployment is not included in this implementation step and will occur only after explicit approval.
