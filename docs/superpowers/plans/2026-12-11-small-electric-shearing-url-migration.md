# Small Electric Shearing URL Migration

## Goal

Move the public product URL from `/products/compact-electric-shearing-machine` to `/products/small-electric-shearing-machine` without renaming the existing database/CMS slug or changing product content and media.

## Implementation

1. Add a single public-product URL resolver that maps the existing internal product slug to the new public slug and normalizes exact legacy links.
2. Make the dynamic product route resolve the new public slug to the existing database product and page-builder document.
3. Add one permanent old-to-new redirect and remove the conflicting reverse legacy alias.
4. Use the public URL resolver for metadata, Open Graph, Product/Breadcrumb structured data, sitemap entries, page revalidation paths, navigation, product listings, and category links.
5. Update hard-coded internal links and repair only the known stale core-advantages heading for this product.
6. Run focused tests, the full test suite, type/lint/build checks, then verify the preview HTTP response, metadata, and sitemap before creating a draft PR.

