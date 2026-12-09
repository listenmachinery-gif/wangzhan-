# ZYRON Site Image Performance Design

## Intent

Reduce image transfer size and page load time across the ZYRON Next.js site without changing visual composition, image semantics, SEO text, machine geometry, logos, transparency, or brand colors. Preserve every original and make all optimization decisions reproducible and reversible.

## Baseline findings

- `public` contains 345 raster/vector image assets totaling 265,288,248 bytes (about 253 MiB).
- 198 assets exceed 200 KiB.
- PNG is the largest contributor: 119 files totaling 154,927,426 bytes.
- JPEG contributes 74 files totaling 91,256,510 bytes, including 4032×3024 product-detail photographs between 2.5 and 5.4 MiB.
- WebP contributes 143 files totaling 19,101,558 bytes.
- Next.js 15 already advertises AVIF and WebP through `next/image`, but no explicit cache TTL or responsive device-size policy is configured.
- Most storefront imagery uses `next/image`; three raw `<img>` uses remain, of which two are intentional (data-URI placeholder and protected signed preview) and one is the generic page-builder image renderer.
- CMS uploads are stored in S3-compatible object storage. `/api/media/[id]` redirects to a short-lived signed URL with `private, no-store`, and CMS images are deliberately marked `unoptimized`, so no persistent optimized derivative is currently served.

## Goals

- Produce an auditable CSV inventory for every asset above 200 KiB, including dimensions, alpha state, classification, size, and code references.
- Generate WebP derivatives only when they are smaller and pass conservative quality rules.
- Keep all original public files and all original CMS objects unchanged.
- Prefer high-quality transparent WebP for machine cutouts and high-quality lossy WebP for photographic content.
- Normalize large photographic derivatives without enlarging any source.
- Update static storefront references to optimized derivatives while leaving legacy URL redirects and original files intact.
- Store new CMS uploads as an immutable original plus a linked optimized derivative.
- Serve the derivative through a cacheable stable `/api/media/[id]` URL, falling back to the original when no derivative exists.
- Preserve existing ALT text, filenames in metadata, page layout, SEO metadata, and machine appearance.

## Non-goals

- No production deployment in this task.
- No deletion or mutation of existing production object-storage originals or database records.
- No blind conversion of SVG, GIF, PDF, or video.
- No visual redesign, cropping, or geometry changes.
- No AVIF derivative generation unless measured gains justify its additional encoding and serving complexity.

## Approaches considered

1. **Rely only on Vercel Image Optimization.** Lowest code change, but retains oversized source uploads, repeats transformations, does not help intentionally unoptimized CMS media, and increases Vercel transformation cost. Rejected as incomplete.
2. **Overwrite public assets in place.** Preserves URLs but risks irreversible quality loss and conflicts with the requirement to retain originals. Rejected.
3. **Original plus immutable WebP derivative (selected).** Keeps every original, switches static references only when the derivative is smaller, and adds the same derivative lifecycle to CMS uploads. This is reversible, testable, cacheable, and minimizes repeated online transformations.

## Static derivative policy

- Inputs: JPEG, PNG, and WebP raster files.
- SVG and GIF are audited but never bulk-converted.
- Assets below the optimization threshold or with less than 10% savings retain their original reference.
- Opaque photographs use WebP quality 84 with smart chroma subsampling.
- Transparent machine/product images use WebP quality 90 and alpha quality 100.
- Diagrams, logos, and text-heavy graphics use a conservative WebP quality profile or lossless WebP when it is smaller.
- Large photographs may be reduced to a maximum 2560-pixel long edge; sources are never enlarged.
- Output lives below `public/_optimized/` with the original semantic directory and basename.
- A generated manifest records original and optimized path, dimensions, alpha state, classification, byte sizes, percentage saved, and quality profile.

## CMS upload policy

- The original upload remains the canonical `MediaAsset` object and checksum record.
- A new `MediaDerivative` record links an immutable `WEB_OPTIMIZED` object to the original asset.
- Unsupported or animated images retain only the original.
- A derivative is stored only when it is at least 10% smaller.
- Upload failure rolls back both original and derivative objects.
- Existing media records remain valid and continue falling back to their original object.
- `/api/media/[id]` serves derivative bytes when available and original bytes otherwise, with a stable cacheable response.

## Compatibility and safety

- Static original URLs remain present and valid.
- Legacy redirect sources and destinations remain unchanged.
- Existing database records are not rewritten.
- Existing media authorization, audit logging, duplicate detection, lifecycle deletion, and replacement behavior remain intact.
- Transparent derivatives must report an alpha channel in automated tests.
- All optimized references must resolve to real files before build.

## Verification

- Unit tests cover classification, alpha preservation, no-enlargement, minimum savings, CMS derivative creation, fallback, cleanup, and cache headers.
- Audit and optimization scripts emit before/after CSV and JSON reports.
- Visual spot checks cover homepage Hero, transparent machine images, product-detail images, material/application photographs, and logos on light and dark backgrounds.
- Run full tests, lint, typecheck, production build, static-reference validation, 404 validation, and responsive screenshots.
- Record Lighthouse or equivalent baseline and local optimized measurements where the environment permits.

