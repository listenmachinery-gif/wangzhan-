# Seven Bending Product Detail Pages — Guillotine Layout Sync

## Intent

Upgrade exactly seven bending and folding product detail pages to the hydraulic-guillotine product-detail presentation without changing any other edited page.

## Scope

The only target slugs are:

- `electro-hydraulic-servo-cnc-press-brake`
- `torsion-bar-cnc-press-brake`
- `nc-hydraulic-press-brake`
- `hydraulic-sheet-metal-folding-machine`
- `electric-sheet-metal-folding-machine`
- `pneumatic-sheet-metal-folding-machine`
- `manual-sheet-metal-folding-machine`

Each target receives the hydraulic-guillotine module copy, images and layout. It retains its own product identity/H1, complete technical-specification section, product/database identity, canonical URL and product-specific SEO title and description. The generated page remains a normal managed `PRODUCT_DETAIL_PAGE`, so the existing Chinese CMS editor can edit every module independently after publication.

## Safety

- Use an explicit target allowlist; reject every other slug.
- Never mutate the source or target content object.
- Skip a target with unpublished CMS changes instead of overwriting it.
- Publish only the seven exact `product-<slug>` page records.
- Keep the hydraulic-guillotine source page unchanged.
- Keep all other product templates and page records unchanged.

## Approach

Use the existing one-time content-clone and publication pattern already used for the shearing pages. A shared clone function supplies deterministic content and SEO; a production-only publication script writes only the allowlisted pages; the shared renderer switches only those seven slugs to the hydraulic-guillotine presentation.
