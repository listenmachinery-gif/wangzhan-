# Hydraulic Guillotine Product Detail Redesign

## Goal

Rebuild only the `hydraulic-guillotine-shear` product detail page so its eight CMS-backed modules follow the supplied nine-screen visual system while preserving the existing URL, sticky navigation order, inquiry submission, SEO output, and all other product pages.

## Design

- Use the existing ZYRON white technical background and the shared product-detail background asset across the page.
- Keep the hero as editable copy on the left and the editable transparent machine image on the right.
- Render Overview as copy plus machine image and three editable capability cards.
- Render six Core Advantages as numbered technical cards without a decorative machine image in the section heading area.
- Render Product Details as a central editable machine image surrounded by seven editable callouts; collapse to a readable card list on small screens.
- Render six Material Versatility cards with editable material images and copy, without a decorative machine image in the section heading area.
- Preserve the full real technical specification dataset and units, restyling the editable table without adding a decorative machine image.
- Render eight editable Optional Configuration cards, six editable Industry Application cards, and the existing working quote form.
- Keep all visible copy and media in the existing Product Page Builder. Do not introduce local-only or mock persistence.

## Data and migration

- Extend material entries with optional image and alt text fields in the versioned product-detail schema.
- Add a deterministic hydraulic-guillotine content upgrade function that seeds the supplied English copy and existing site assets while preserving verified technical rows.
- Add an explicit one-time publish script that creates a draft/version and publishes through the existing page service. It must never run automatically during normal builds.

## Safety and compatibility

- The specialized renderer is selected only for `hydraulic-guillotine-shear`; the generic template remains unchanged for every other product.
- Existing CMS media URLs remain supported and unoptimized where required.
- Existing stored pages without new material media fields remain valid through schema defaults.
- The deployment will be verified with focused tests, type checking, lint/build checks, a local responsive render, and Vercel production status.
