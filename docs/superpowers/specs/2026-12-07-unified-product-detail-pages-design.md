# Unified Product Detail Pages — Design

## Goal

Unify every published product detail page behind one SEO-friendly template while preserving product URLs, product-specific media, verified technical values, the existing inquiry API, and the existing CMS security/versioning model.

## Existing capabilities reused

- `Product`, `ProductSection`, `ProductModel`, specification templates/values and product SEO records remain authoritative source data.
- `SitePage` and `PageVersion` remain the persistent draft/publish/history/rollback store.
- the existing media library, media references, RBAC guards, audit log and `/api/inquiry` endpoint remain in use.
- legacy specialist product pages remain a safe fallback until a unified page is explicitly published.

## Content architecture

Add one validated `PRODUCT_DETAIL_PAGE` page-builder component. Its content contains:

- product-bound hero copy, image, image presentation and CTA labels;
- exactly eight body sections with stable anchors: `overview`, `core-advantages`, `product-details`, `material-versatility`, `technical-specifications`, `optional-configurations`, `industry-applications`, `request-a-quote`;
- editable images, alt text, captions, ordering, technical table columns/rows/units, quote copy and form labels;
- editable SEO title, description, canonical, Open Graph image and indexing flag;
- migration state (`ready` or `needs-review`) and source fingerprint.

The single component makes the eight-module contract atomic: editors cannot accidentally publish a page with duplicate anchors or missing sections.

## Rendering

`ProductDetailPageTemplate` server-renders all visible copy and tables. A small client sticky-navigation component supplies smooth scrolling, hash updates, active-section observation, mobile horizontal scrolling, `aria-current`, keyboard focus and reduced-motion behavior. The hero is left copy/right contained machine media. All eight sections use one industrial rhythm and the ZYRON colors `#80C900` and `#595E66`.

The request section uses the existing inquiry endpoint and pre-fills the bound product name and source path. Product and breadcrumb JSON-LD are emitted without price/review/stock claims.

## CMS

The existing Page Builder detects `PRODUCT_DETAIL_PAGE` and opens a Chinese structured editor instead of a raw JSON field. It supports hero and section copy, repeatable media/items, alt/caption, table columns and rows, materials, options, applications, quote fields and SEO. Existing Page Builder save, preview, publish, history and rollback controls remain unchanged and protected by existing permissions.

## Migration

An idempotent migration builds a draft document per database product. It maps existing verified product modules and specification tables first, then uses the legacy catalogue only as a non-destructive fallback. Existing unified documents are skipped. Existing custom page documents are recorded as review-needed and preserved in version history. Missing real content is marked `needs-review`; publish validation rejects it. A JSON audit report lists migrated, skipped, review-needed and failed slugs without exposing credentials.

## Safety rulings

- No guessed technical values. Missing facts remain visibly marked for administrator review in draft only.
- No automatic publication. Migration creates or updates drafts; the public route switches only after normal CMS publication.
- No new database tables are needed because current SitePage/PageVersion/MediaReference/SeoRecord structures already satisfy persistence, versions, permissions and media retention.

