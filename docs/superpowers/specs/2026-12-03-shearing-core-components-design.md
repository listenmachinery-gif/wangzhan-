# Shearing Core Components Module Design

## Intent

Add a reusable, CMS-managed `CoreComponentShowcase` module to the Shearing Machines series page immediately before FAQ. Match the supplied 1752 × 897 visual target while preserving real HTML copy and using only the supplied blade visual as the source asset.

## Scope

- Add a reusable category-page module type with editable label, number, two-line H2, subtitle, body copy, image/ALT, colors, and sortable selling points.
- Seed the exact supplied English content and four selling points for Shearing Machines.
- Insert the module once, directly before FAQ, without changing unrelated modules.
- Keep the existing category navigation data-driven, rename links to the visible module names, omit Hero from the navigation, and pin the navigation below the 72px global header while scrolling.
- Reuse the current SitePage draft/published JSON, Page Builder, media picker, permissions, preview, versioning, audit log, and Vercel deployment mechanisms. No database migration.

## Visual Source and Asset Ruling

The supplied image at `/Users/zhangmingwei/Desktop/ee112cd3-b424-4c95-b865-c02bea642a9a.png` is the visual truth. The web module must not use that full screenshot as a background. Only the right-side blade photograph will be losslessly cropped into a dedicated local image asset; all headings, paragraph text, dividers, and selling points remain editable HTML. No third-party or regenerated blade image is allowed.

## Layout

- Desktop: 37% copy / 63% blade image; selling points in four equal columns; no cards, borders, icons, buttons, or decorative geometry.
- Tablet: copy then image; selling points 2 × 2.
- Mobile: single-column copy and image; selling points 2 × 2; no horizontal overflow.
- Colors: `#80C900`, `#595E66`, `#F2F3F5`, `#F8F9FA`, and `#C8CBD0` only.

## Navigation

The sticky navigation is generated from enabled and visible nodes in page order. Shearing page labels are `Overview`, `Product Range`, `Machine Comparison`, `Smart Machine Selector`, `Core Components`, `FAQ`, and `Industry Applications`. It remains `position: sticky` at `top: 72px`, directly below the global header, for the rest of the category page.

## Publishing

An idempotent, approval-gated production publisher adds the module to both draft and published documents, normalizes the Shearing navigation labels, creates a page version and audit record, and never duplicates the module.

## Acceptance

- Module appears directly before FAQ in default and published Shearing documents.
- CMS can edit all required content, image, ALT, colors, and selling-point order.
- H2 and copy are semantic HTML; image uses Next.js Image and the supplied default ALT.
- Sticky navigation uses the required names and stays pinned on desktop and mobile without horizontal page overflow.
- Unit, browser, type, lint, production build, and screenshot QA pass at 1920, 1752, 1440, 1280, 768, and 390 widths.
