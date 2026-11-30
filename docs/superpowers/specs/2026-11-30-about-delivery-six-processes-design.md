# ABOUT ZYRON Delivery Process Expansion Design

## Intent

Expand the existing `FROM OUR WORKSHOP TO YOUR FACTORY` delivery-process area from three cards to six cards while keeping its published heading, description, visual structure, and every other ABOUT ZYRON section unchanged. The six cards must remain editable through the existing page builder, including text, image, alt text, link, focal point, and order.

## Constraints

- Preserve the current first three process cards exactly.
- Preserve the current delivery eyebrow, title, description, item label, and surrounding ABOUT ZYRON content.
- Desktop remains the existing three-column grid, producing two rows for six cards; tablet remains two columns and mobile remains one column.
- Do not introduce a new CMS table or duplicate editor. Reuse the existing `ABOUT_GLOBAL_DELIVERY.items` structured repeater and media library.
- Existing published documents with only three items must render and edit as six items without destructive database replacement.

## Approach

Use a non-destructive document normalizer. When an ABOUT ZYRON document contains fewer than six delivery items, append only the missing default items 04–06 and leave every existing node and field untouched. Apply this normalizer to both the public `/factory` document and the admin page-builder document. Update the fallback document to contain all six items.

This is preferred over republishing the entire ABOUT document because a full republish would overwrite existing CMS copy. It is also preferred over a CSS-only duplicate because duplicated visual cards would not be editable in the CMS.

## New process cards

- `04 — Final Inspection`: verify the configured machine, accessories, and documentation before packing.
- `05 — Export Packing`: protect the machine and confirmed accessories for international transport.
- `06 — Shipping Coordination`: coordinate shipment details and destination information for dispatch.

The new cards use existing ABOUT workshop/factory media by default and remain replaceable from the media library.

## Acceptance

- Public desktop output contains six process cards in a 3 × 2 grid.
- Existing delivery copy and the first three cards are byte-for-byte unchanged by normalization.
- `/admin/about` opens the delivery module and exposes six editable structured items and six image-replacement controls.
- Documents already containing six or more items are not modified.
- Unit, editor, rendering, lint, typecheck, build, and rendered desktop/mobile checks pass.
