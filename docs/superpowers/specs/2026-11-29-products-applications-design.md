# Products Applications Showcase Design

## Goal

Add the next Products-page section as a premium, English-only Applications showcase. It must visually follow the supplied reference, use the six supplied application images, remain responsive and accessible, and be fully editable through the existing page-management draft/publish workflow.

## Visual direction

- Dark graphite industrial backdrop with restrained metallic lighting.
- Maximum content width of 1600px and typography aligned with the preceding Featured Machines module.
- Header hierarchy: green rule and uppercase eyebrow, 56–60px white H2, muted supporting copy, optional application-count label.
- Six image-led cards in a 3x2 desktop grid, 2-column tablet grid, and single-column mobile stack.
- Cards use a 16:9 image area, subtle border, 4–6px radius, dark information rail, green bottom accent, line icon, title, description, and circular arrow.
- The entire card is a keyboard-accessible link. Hover raises the image scale to 1.03 without layout shift, brightens the border, and emphasizes the green accent.
- Frontend content contains no Chinese text.

## Default content

- Eyebrow: `03 / APPLICATIONS`
- Heading: `From Sheet Metal to Real-World Applications.`
- Description: `Discover the possibilities of sheet metal fabrication through real-world components and finished products.`
- Count label: `06 APPLICATION AREAS`
- Footer CTA eyebrow: `HAVE A SPECIFIC MANUFACTURING REQUIREMENT?`
- Footer CTA title: `Talk to our application engineers.`
- Footer CTA link: `TALK TO OUR ENGINEERS →`

Default card order:

1. Metal Components
2. Enclosures & Cabinets
3. Cylinders & Curved Parts
4. HVAC Ductwork
5. Stamped & Formed Parts
6. Material Recycling

## Architecture

- Add a dedicated `PRODUCT_APPLICATIONS` page-builder component type so existing generic Applications modules are untouched.
- Store module content in the existing `SitePage` draft and published JSON document; reuse PageService validation, versioning, media reference tracking, permissions, and cache invalidation.
- Add a typed Zod configuration model and default content under `lib/product-applications/`.
- Add a server-rendered frontend component under `components/products/` and place it after Featured Machines on `/products`.
- Add a specialized Page Builder editor with media-library selection, live preview, card ordering, add/duplicate/delete, visibility/status controls, text/image/link editing, appearance controls, and default reset.
- Add `/admin/applications` as a convenience entry that opens the Products page builder on the Applications node.
- Keep the publish script idempotent and preserve existing customized Applications content.

## Data model

Module settings include enabled state, header copy, count label, footer CTA copy/link, animation switch, and appearance values (colors, widths, spacing, columns, aspect ratio, radius, typography, hover scale, duration).

Each card includes a stable ID, enabled state, `draft|published` status, order, title, description, image, alt text, icon key, destination type, destination URL, related category slugs, image focal position, and optional image scale.

Only enabled and published cards render on the public page. URLs are restricted to site-relative paths, anchors, or HTTPS. Images are restricted to site-relative paths.

## Responsive and accessibility behavior

- Desktop: 3 columns, large title, full metadata rail.
- Tablet: 2 columns; typography and spacing reduce proportionally.
- Mobile: 1 column, auto height, no horizontal overflow, minimum 44px tap target.
- H2 for section title and H3 for card titles.
- Descriptive ALT text, visible keyboard focus, reduced-motion support, semantic links, and WCAG-aware contrast.

## Acceptance

- The preceding Products sections remain unchanged.
- All six supplied images render sharply with consistent cropping and no distortion.
- Frontend contains no Chinese copy.
- Card order, visibility, status, copy, image, ALT, icon, link, and appearance can be edited and published through the existing CMS.
- Draft changes do not affect the public page until publication.
- Desktop/tablet/mobile layouts have no overlaps or horizontal overflow.
- Whole-card navigation works and default links are valid existing product-series or contact destinations.
- Unit tests, lint, type checking, production build, browser interaction checks, and visual QA pass before deployment.
