# Shearing Machine Comparison Design

## Intent

Update only the Shearing Machines `MACHINE COMPARISON` module so the section heading copy and existing left-aligned arrangement remain unchanged, while its type scale matches the preceding Product Range module and its comparison table follows the supplied reference.

## Design decisions

- Preserve the existing eyebrow, title, and introductory paragraph verbatim.
- Use the preceding Product Range module's 1600px content width and 45–54px desktop heading scale.
- Render a text-only six-column table with no product thumbnails.
- Use a dark first header cell, green machine header cells, a light gray row-label column, subtle alternating body rows, fine grid lines, and restrained 6px outer corners.
- Replace the comparison values with the supplied reference copy, including all six comparison rows.
- Show one centered italic note beneath the table: `Selection depends on material thickness, cutting length, accuracy and production demand.`
- Keep the existing consultation CTA below the note so the requested change remains scoped to the heading scale, table, and table note.
- On narrow screens, keep the table readable through horizontal scrolling instead of collapsing or truncating values.

## Content management and compatibility

- Add a dedicated `SHEARING_MATRIX` comparison layout option inside the existing category-page editor; do not add another admin page.
- Continue using the existing editable headers, rows, disclaimer, CTA, and product association fields.
- Upgrade only the exact legacy Shearing comparison content at render/edit time so already-published content adopts the new design without changing other categories or intentionally edited content.

## Verification

- Tests cover the exact six rows, note copy, no machine images, layout marker, legacy upgrade safety, and editor layout control.
- Validate desktop and mobile width, table scrolling, console errors, lint, typecheck, unit tests, and production build.
