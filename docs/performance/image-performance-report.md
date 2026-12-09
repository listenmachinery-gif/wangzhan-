# ZYRON image delivery optimization report

Generated: 2026-12-09 (Asia/Shanghai)

## Outcome

- Static asset inventory: **345 files / 265,288,248 bytes** before optimization; **198 files exceeded 200 KB**.
- Current source audit: **272 unique literal image URLs**, plus dynamic CMS media references in **25 source files**. No local image URL is missing.
- Generated and connected **260 optimized WebP derivatives**. Their source payload fell from **259,244,793 bytes to 34,651,410 bytes**, a **86.63%** reduction. Original files remain available as backups.
- Browser verification covered five representative routes at desktop and mobile sizes. All **167/167 actual image responses** were WebP or AVIF, with **0 failed requests and 0 broken image elements**.
- Integrity verification passed for all **260 derivatives**. All **93 images containing real transparent pixels** retained transparency; no image was enlarged and no aspect ratio changed.

## Source inventory and optimization

| Role | Files optimized | Source bytes | Optimized bytes |
| --- | ---: | ---: | ---: |
| Hero | 24 | 25,737,319 | 1,986,700 |
| Transparent product | 88 | 91,021,422 | 10,266,748 |
| Product detail | 24 | 80,952,320 | 5,729,710 |
| Material | 70 | 21,002,779 | 11,220,196 |
| Icon / logo | 6 | 5,313,889 | 345,980 |
| Other | 48 | 35,217,064 | 5,102,076 |

The original 2.1 MB application icon was also backed up to `original-images/app/icon.png` and replaced by a visually equivalent 512 px lossless PNG of about 27 KB.

## Frontend URL mapping

- Optimized static URLs used directly: **184**.
- Existing original/static URLs retained: **87**.
  - 77 are already WebP, 9 are SVG, and 1 is JPEG.
  - Only two retained files exceed 200 KB: `automotive-equipment-parts.jpg` (449,589 bytes) and `cone-parts.webp` (234,194 bytes). Re-encoding them did not achieve the minimum 10% saving without a quality tradeoff, so the source was retained. Where rendered through `next/image`, the browser still received a modern responsive derivative.
- External URL: **1**, the site's own absolute Open Graph logo URL. It is metadata, not a large in-page runtime asset.
- Missing local URLs: **0**.
- CSS background references were included in the scan; **26 source files** contain background-image usage.

Static references were switched from original paths to `/_optimized/...`. This path change invalidates old image optimizer/CDN entries for the current release. The rewrite script is idempotent and will not add repeated `/_optimized` prefixes on later runs.

CMS media uses `/api/media/{id}`. New uploads save the immutable original and an optimized WebP derivative. Existing historical images without a derivative are optimized on first public request and the derivative is persisted. Replacing an image creates a new media ID, so published replacements have a new URL instead of reusing an immutable cached response.

## Actual browser delivery

Tested routes:

- `/`
- `/products/series/shearing-machines`
- `/products/hydraulic-guillotine-shear`
- `/products/series/bending-machines`
- `/products/series/laser-cutting-machines`

| Viewport / route | Image requests | Transferred bytes | Modern format responses |
| --- | ---: | ---: | ---: |
| Desktop home | 23 | 641,248 | 23/23 |
| Desktop shearing category | 16 | 272,851 | 16/16 |
| Desktop hydraulic guillotine detail | 28 | 246,233 | 28/28 |
| Desktop bending category | 13 | 214,125 | 13/13 |
| Desktop laser category | 8 | 128,843 | 8/8 |
| Mobile home | 23 | 205,845 | 23/23 |
| Mobile shearing category | 15 | 101,387 | 15/15 |
| Mobile hydraulic guillotine detail | 22 | 133,402 | 22/22 |
| Mobile bending category | 12 | 82,853 | 12/12 |
| Mobile laser category | 7 | 39,586 | 7/7 |

Total image transfer across the five routes was **1,503,300 bytes on desktop** and **563,073 bytes on mobile**. The mobile test therefore downloaded about **62.5% fewer image bytes** than desktop. Images were fully scrolled into view so this includes lazy-loaded content, not only the initial viewport.

The largest observed natural-width/display-width ratio was about **1.27× on desktop and 1.25× on mobile**. No representative mobile image downloaded a desktop-scale 1440/1920 px derivative for a small display slot.

The direct homepage background returned the optimized 71,618-byte WebP. Its public URL uses revalidation (`max-age=0`), while Next.js optimized response URLs use a one-year cache and include responsive width/quality parameters. Other generated static image responses also used a one-year browser cache.

## Lighthouse performance

Mobile Lighthouse, production baseline versus the locally built optimized release:

| Route | Baseline score | Optimized score | Baseline image bytes | Optimized image bytes | Baseline LCP | Optimized LCP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 96 | 93 | 72,206 | 184,079 | 2.6 s | 3.2 s |
| Shearing category | 97 | 96 | 80,112 | 60,841 | 2.4 s | 2.8 s |
| Hydraulic guillotine detail | 85 | 94 | 5,166,554 | 26,677 | 3.7 s | 3.0 s |

The hydraulic product page shows the clearest like-for-like gain: image transfer fell by about **99.5%**, with performance rising from 85 to 94. The local home page is not a like-for-like CMS data comparison with production: the local QA database selects a different hero and loads a roughly 10 MB video. The image system itself transferred 184 KB, but that video dominates the page's total weight and should be handled in a separate video optimization task.

## Next.js and loading behavior

- `next/image` remains enabled with WebP and AVIF output, responsive device widths, explicit `sizes`, and a one-year optimizer cache.
- Only first-view/LCP candidates use priority loading. Mega-menu and non-first carousel/application images now lazy-load.
- Responsive desktop/mobile verification showed different request counts and substantially smaller mobile transfer.
- Width/height or fill sizing remains present to avoid image-induced layout shift; measured CLS was 0 on the representative Lighthouse pages.

## CMS upload pipeline

- Original uploads are stored unchanged with immutable caching.
- JPEG, PNG and WebP uploads receive a role-aware WebP derivative when it saves at least 10%.
- Transparent product PNGs use a higher-quality profile and preserve real Alpha transparency.
- Original and derivative records are linked through `MediaDerivative`; deletion removes both only through the existing authenticated media workflow.
- The public media endpoint serves the derivative with `ETag`, immutable CDN/browser caching, and the optimized MIME type.
- Special/animated formats are not blindly converted.

The production object store could not be enumerated from this worktree because production credentials are not present. No production database records or cloud originals were changed. The code path covers all existing `/api/media/{id}` records lazily and all future uploads immediately, but a full production media count requires deployment credentials and a production-safe read-only audit.

## Verification

- Unit tests: **222 files / 1,105 tests passed**.
- Media integration tests: **13 passed**.
- TypeScript: passed.
- Production build: passed, 49 static pages generated.
- ESLint: 0 errors; one pre-existing unrelated unused-variable warning remains in `scripts/seed-applications-content.ts`.
- Browser delivery: 10 route/viewport scenarios, 167 image responses, 0 failed, 0 broken.
- No production deployment was performed.

Supporting machine-readable reports:

- `docs/performance/image-audit-before.csv`
- `docs/performance/image-audit-baseline.json`
- `docs/performance/image-optimization-results.csv`
- `docs/performance/frontend-image-usage.csv`
- `docs/performance/frontend-image-usage.json`
- `docs/performance/image-integrity.json`
- `docs/performance/browser-image-delivery.json`
- `docs/performance/lighthouse/*.json`
