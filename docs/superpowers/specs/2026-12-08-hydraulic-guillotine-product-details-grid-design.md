# Hydraulic Guillotine Product Details Grid Design

## Intent

Move Product Details ahead of Core Advantages on the hydraulic guillotine product detail page and restyle Product Details using the selected “精致好用的设计” reference from the XPENG L05 page.

## Selected approach

- Keep the existing ZYRON page, content model, inquiry flow, industrial background, and brand colors.
- Reorder the sticky navigation and rendered sections to Overview → Product Details → Core Advantages → remaining sections.
- Render exactly six editable Product Details cards in a responsive 3-column × 2-row desktop grid.
- Match the reference section’s centered heading, generous whitespace, 16:9 full-bleed imagery, bottom gradient text overlay, and restrained hover zoom.
- Stack to two columns on tablet and one column on mobile without horizontal overflow.

## CMS and data

The six visible cards continue to use the existing Product Details item fields: image, alt text, component name, and technical description. The release seed contains exactly six visible items; administrators can replace every image and edit every text field through the existing page editor.

## Non-goals

- No changes to modules other than Product Details, Core Advantages order, and their sticky-nav order.
- No changes to verified technical specification values, SEO routes, inquiry behavior, or other product pages.
- No copying of XPENG assets or code.
