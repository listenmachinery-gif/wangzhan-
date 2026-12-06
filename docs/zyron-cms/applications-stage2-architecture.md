# ZYRON Applications — Stage 2 Data and CMS Contract

## Scope and release boundary

This stage establishes the server-side data foundation and the future management contract only. It does not add public Applications routes, change the navigation, run the database migration in production, import production data, or deploy the website. The approved six Stage 1 visuals remain review artifacts and are not copied into `public/`.

The authoritative dataset is stored at `prisma/data/applications/zyron-applications-v1.json`. It is read only by server-side scripts. Public and admin interfaces must query paginated database records and must never ship the complete JSON file to the browser.

## Preserved source inventory

| Entity | Supplied records | Storage rule |
|---|---:|---|
| Industries | 22 | Stable source IDs `IND-01` through `IND-22` |
| Industry product applications | 392 | Every source row remains a membership |
| Canonical products | 389 | Three repeated English labels are canonicalized without deleting memberships |
| Process categories | 14 | Stable codes `S/L/P/B/F/R/H/D/C/W/X/RF/ST/VG` |
| Product process steps | 1,493 | Stable source step IDs and alternative groups |
| Candidate equipment links | 5,231 | Draft and non-public until independently verified |

The repeated labels are Access Panel, Roof Panel, and Fender. Each has one canonical product and two industry memberships, preserving all six supplied source rows.

## Source and editorial separation

Every imported entity stores `sourceData`, `sourceHash`, `sourceVersion`, and `importedAt`. Editorial fields—titles, summaries, overview copy, media, SEO, components, technical challenges, publication state, review decisions, and verified catalog links—live outside that source snapshot.

On re-import:

1. New stable IDs create draft records.
2. Changed stable IDs update only the source snapshot and provenance columns.
3. Matching hashes are reported as unchanged.
4. Missing source IDs receive `archivedAt`; they are not hard-deleted.
5. Editorial fields and equipment verification links are never overwritten.
6. Every create, source update, and archive stores source-only before/after snapshots in an import batch.

Rollback restores source snapshot fields from the selected batch. It must not restore or overwrite editorial fields modified after that import.

## Equipment verification and public visibility

Source equipment names are candidates, not catalog claims. `sourceIsZyronProduct` is provenance only and does not grant public visibility.

A candidate may be presented publicly as ZYRON equipment only when both conditions are true:

- `verificationStatus` is `VERIFIED`;
- either `catalogProductId` or `catalogModelId` points to an existing canonical catalog record.

Draft, disabled, unmapped, or text-only candidates remain internal. Public page queries must apply this rule centrally rather than infer it from a machine name.

## CMS information architecture

The existing administrator authentication, roles, media library, audit log, page versions, and publication workflow are reused.

Proposed routes:

- `/admin/applications` — overview, integrity state, recent imports, review queues.
- `/admin/applications/industries` and `/[id]` — ordering, copy, images, SEO, linked applications, draft/preview/publish, archive/restore.
- `/admin/applications/products` and `/[id]` — canonical copy and media plus each industry-specific membership.
- `/admin/applications/processes` and `/[code]` — 14 process definitions, diagrams, copy, SEO, ordering, and linked steps.
- `/admin/applications/equipment-candidates` — searchable verification queue, catalog product/model mapping, notes, approve/disable actions.
- `/admin/applications/solutions` and `/[id]` — solution title, input material, finished part, station sequence, optional equipment, risks, imagery, SEO, preview, and publishing.
- `/admin/applications/imports` and `/[batchId]` — upload/preflight, exact counts, conflicts, dry-run diff, apply, and source-only rollback.

Roles follow least privilege:

- Viewer: read and preview.
- Editor: edit draft copy, media, SEO, and ordering.
- Engineer/reviewer: review process routes and verify equipment mappings.
- Publisher: publish or unpublish approved content.
- Administrator: imports, rollback, archive/restore, permissions.

All mutations create audit entries. Referenced records use archive/restore instead of destructive deletion.

## Editing and publication behavior

The following are independently editable: all English and Chinese copy, images and alt text, SEO fields, product components, materials, technical challenges, process descriptions, station copy, equipment mappings, CTA labels and targets, display order, page status, and review status.

Drafts can be previewed without changing the public version. Publishing creates a version snapshot and records the publisher and timestamp. Unpublishing returns the public record to a non-visible state without deleting draft work. Importing never publishes content.

## Server query contract for Stage 3

Public routes will use server-side, paginated queries:

- Industry directory: published, non-archived industries ordered by `displayOrder`.
- Industry detail: one published industry, paginated published memberships, process summaries, and verified equipment only.
- Product application detail: canonical product plus one requested industry membership and its ordered steps.
- Process directory/detail: published process records and paginated linked products.
- Solution detail: published solution with ordered stations and verified equipment mappings.

Initial HTML contains the selected page content for SEO. The complete database is never embedded in the client. Search and filters return bounded results with stable cursors.

## Import operations

`npm run applications:verify` validates and reconciles the source without a database connection.

`npm run applications:import -- --dry-run` is the default safe preflight. Write mode requires both `--confirm-write=IMPORT_APPLICATIONS` and `APPLICATIONS_IMPORT_ALLOW_WRITE=true`. A production-like database additionally requires `--authorize-production` and `ZYRON_PRODUCTION_CHANGE_AUTHORIZED=true`.

Before Stage 3 begins, apply the generated migration in the intended non-production environment, run a dry import, review the batch report, then perform an authorized write and repeat the verification queries against the database.
