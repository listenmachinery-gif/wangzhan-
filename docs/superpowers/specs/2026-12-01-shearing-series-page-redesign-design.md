# Shearing Machines Series Page Redesign

## Goal

Replace the published Shearing Machines category page with the seven modules defined in the supplied document while preserving the existing sticky anchor navigation, page-builder workflow, media library, draft/publish separation, authentication, and all other category pages.

## Information architecture

The public page contains exactly these enabled content modules, plus the sticky navigation:

1. Hero
2. Overview
3. Product Range
4. Machine Comparison
5. Engineering & Core Technical Advantages
6. Industry Applications
7. Selection Guide

The sticky navigation uses those exact module names and scrolls horizontally on narrow screens.

## Implementation approach

- Extend the existing category page schema with a dedicated comparison module.
- Add backward-compatible optional fields required by the richer Hero, Overview, Product Range, and Selection Guide layouts.
- Create a shearing-specific default document without changing the generic documents used by the other seven categories.
- Reuse the five existing published shearing product records and their local ZYRON imagery.
- Reuse existing real application and engineering detail imagery already present in the repository. No third-party imagery or invented performance figures are introduced.
- Render a dark industrial Hero, a light Overview, a dark product showcase, a technical comparison table, a dark engineering grid, a light photographic applications grid, and a light six-factor selection guide with a consultation banner.
- Continue using the existing `/admin/category-pages/[categoryId]` page builder. No duplicate admin route or data store is created.
- Publish the new document through a one-time, explicitly gated deployment action after build succeeds.

## Responsive behavior

- Desktop: editorial two-column Hero and Overview; full-width product showcase; comparison table; 2 × 2 engineering grid; 3 × 2 applications and selection grids.
- Tablet: balanced two-column cards where space permits; the comparison table remains horizontally scrollable.
- Mobile: single-column sections, contained product images, horizontally scrollable sticky anchors and comparison content, no clipped media, and no text/image overlap.

## Accessibility and SEO

- Preserve a single page H1 in Hero; all module headings are H2 and card headings are H3.
- Use actual HTML links and buttons with focus-visible states.
- Keep all images meaningful with editable ALT text.
- Respect reduced motion.
- Update the category page metadata to the supplied title and description through the existing page route metadata path.

## Publication and rollback

- Draft and published documents remain persisted in `SitePage`.
- The one-time publication script snapshots the previous published document in page history before replacing it.
- The deployment gate is removed after the production publication completes, leaving no recurring database mutation.

