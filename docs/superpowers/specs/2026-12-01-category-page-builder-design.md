# ZYRON Category Page Builder Design

## Intent

Replace the fixed three-section product-series presentation with one reusable, configurable category-page system for ZYRON's eight existing product categories. Editors need independent draft, preview, publish and rollback workflows without changing the home page, Products index, product detail pages, global navigation or footer.

## Goals

- Keep existing public category URLs at `/products/series/{slug}`.
- Render twelve category-specific section types through one shared template and registry.
- Reuse real category products, published shipping records, the media library, SEO overlays, inquiry intake, authentication and permissions.
- Give each category an independent CMS document, module order and published snapshot.
- Provide structured editors, responsive preview, undo/redo, media selection, module add/duplicate/hide/delete/reorder, version history and rollback.
- Preserve server-rendered headings, links, FAQs and structured data.

## Non-goals

- Do not create a second product database, media library, inquiry system or authentication model.
- Do not change the home page, Products index or individual product detail layout.
- Do not publish invented product parameters, certifications, shipment counts, testimonials or warranty claims.
- Do not deploy this work without explicit approval.

## Constraints

- The reference site's automated screenshots are blocked by its security verification; geometry therefore uses configurable ZYRON baseline tokens documented in `docs/category-page-reference.md`.
- Existing category slugs remain canonical even where their names differ from the proposed example routes.
- Empty real-data modules hide or show an honest empty state rather than fabricated content.

## Approaches considered

### Separate category CMS tables

This most literally mirrors the suggested entity list, but duplicates existing `SitePage`, `PageVersion`, media-reference, publishing and audit infrastructure. It adds migration risk and two parallel page builders.

### Extend existing page builder (selected)

Each category uses an existing `SitePage` with slug `series-{categorySlug}` and page type `CATEGORY`. New category-specific node types use the existing validated document schema, draft/publish transactions, version history, media references, permissions and responsive style controls. A dedicated category-page index and editor route present the same engine as a focused Category Page Builder.

### Keep fixed route JSX and add per-category settings

This is smaller initially, but cannot provide arbitrary module addition, duplication, ordering or versioned snapshots and would repeat editor logic.

## Architecture

- `lib/category-page/` owns validated module schemas, default documents, category-specific English profiles, document helpers and public context construction.
- `components/category-page/` owns the shared template, registry-facing renderers and small interactive clients for sticky navigation, video, advantages, stories and FAQ.
- The existing page builder registry gains twelve category module definitions and a structured `CategoryModuleEditor`.
- `PageRenderer` accepts an optional category rendering context so automatic product and shipment sources work in both public pages and the editor preview.
- `/admin/category-pages` lists the eight database categories and initializes missing `SitePage` documents only after an explicit user action.
- `/admin/category-pages/[categoryId]` loads the focused three-column editor while preserving the generic page APIs and version history.
- The public series route loads the published category CMS snapshot. If none exists, it renders the safe default template without writing to the database.

## Data and publishing

No destructive migration is required. Content persists in `SitePage.draftContent` and `publishedContent`; versions persist in `PageVersion`; media pointers continue through `MediaReference`; audit records continue through `AuditLog`. Publishing remains atomic through `PageService.publish()` and revalidates the existing series URL.

## Rendering and SEO

- The shared category template retains one H1 and uses H2/H3 hierarchy.
- Breadcrumb, CollectionPage/ItemList and FAQPage JSON-LD are generated only from real published content.
- Product links resolve to existing published product pages.
- FAQ content is rendered in the initial HTML.
- Missing media uses the existing neutral ZYRON fallback rather than third-party imagery.

## Admin behavior

Category pages expose only category modules in the module library. Hero and sticky navigation are single-instance modules; other registered modules may repeat. Copying regenerates node IDs and anchors. Navigation labels and anchors live in validated module content, so hiding, removing or reordering modules automatically changes the sticky navigation.

## Safety and accessibility

- Existing page permissions protect all writes and publishing.
- Content remains structured and script-free through Zod validation.
- Modal focus, keyboard activation, visible focus styles, reduced-motion support and semantic disclosures are required.
- External URLs remain HTTPS-only; internal URLs remain site-relative.

## Verification

Tests cover schema rejection, default isolation between categories, module registry behavior, public rendering, dynamic navigation, draft/publish separation, permissions, inquiry context, SEO JSON-LD and responsive overflow. Playwright verifies the eight routes plus desktop, tablet and mobile editor/page interactions. Lint, typecheck, unit, integration and production build must pass before handoff.
