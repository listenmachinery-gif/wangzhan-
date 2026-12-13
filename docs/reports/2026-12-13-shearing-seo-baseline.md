# ZYRON Shearing SEO Baseline — 2026-12-13

## Scope and protected baseline

- Branch: `codex/shearing-seo-comprehensive`
- Base commit: `8a7cb42ba4b0a543ca3dc998adbbe3e8aa61313e`
- Framework: Next.js `^15.5.19`, App Router
- Production host checked: `https://www.zyroncnc.com`
- Authorized routes: one shearing-series route and five shearing product routes only.
- Desktop and mobile baseline screenshots are stored outside `/public` in `/Users/zhangmingwei/.codex/visualizations/2026/11/14/01a1d9f5-6fe8-7d23-861e-24764e9c9ebb/shearing-seo-baseline/`.
- All six production pages returned HTTP 200 and the tested 390 px viewport had no horizontal document overflow.

## Production metadata before this task

| Route | Status | Title | Description | Canonical |
|---|---:|---|---|---|
| `/products/series/shearing-machines` | 200 | Industrial Shearing Machines for Sheet Metal Cutting \| ZYRON | Explore ZYRON metal shearing machines, from foot-operated and electric shears to hydraulic swing-beam and guillotine machines for precise sheet metal cutting. | Self-referencing HTTPS + www |
| `/products/hydraulic-guillotine-shear` | 200 | Hydraulic Guillotine Shearing Machine \| ZYRON | Explore the ZYRON hydraulic guillotine shearing machine, its rigid welded frame, guided blade beam, material capability, options, applications and verified technical specifications. | Self-referencing HTTPS + www |
| `/products/hydraulic-swing-beam-shear` | 200 | Hydraulic Swing Beam Shearing Machine \| ZYRON | ZYRON hydraulic swing beam shearing machine supports reliable sheet and plate cutting with hydraulic drive, adjustable blade clearance and backgauge positioning. | Self-referencing HTTPS + www |
| `/products/energy-saving-electric-shearing-machine` | 200 | Energy-Saving Electric Shearing Machine \| ZYRON | ZYRON energy-saving electric shearing machine supports repeatable thin-sheet cutting with an efficient mechanical drive and adjustable backgauge positioning. | Self-referencing HTTPS + www |
| `/products/small-electric-shearing-machine` | 200 | Small Electric Shearing Machine \| ZYRON | ZYRON small electric shearing machine supports straight, repeatable thin-sheet cutting with a compact mechanical drive and adjustable backgauge positioning. | Self-referencing HTTPS + www |
| `/products/foot-shear` | 200 | Foot Shearing Machine for Sheet Metal \| ZYRON | Explore ZYRON’s foot-operated sheet metal shear for straight cuts. Review machine specifications and request a quote for your sheet metal workshop. | Self-referencing HTTPS + www |

All five product pages currently output `Organization`, `WebPage`, and `BreadcrumbList` JSON-LD. This is intentionally retained for inquiry-only B2B pages because the site does not publish a verifiable offer, review, or aggregate rating. The series page outputs `BreadcrumbList`, `CollectionPage`, `ItemList`, and an existing category `FAQPage`.

## Already correct

- **Already Correct:** Each product has one visible H1 matching its product identity.
- **Already Correct:** All six canonical URLs use HTTPS, www, and the current public path.
- **Already Correct:** All five product pages expose `index, follow`; no route-level noindex was found.
- **Already Correct:** `/products/compact-electric-shearing-machine` returns a one-hop 308 to `/products/small-electric-shearing-machine`.
- **Already Correct:** `/categories/shearing-machines` returns a one-hop 308 to `/products/series/shearing-machines`.
- **Already Correct:** Product structured data does not fabricate price, availability, reviews, or ratings.
- **Already Correct:** The foot-shear page has no Optional Configurations section and already has a Related Machines section.
- **Already Correct:** The series product cards use the five current product URLs, including the new small-electric URL.
- **Already Correct:** `robots.ts` permits public pages while protecting admin and private inquiry paths, and declares the production sitemap.
- **Already Correct:** `sitemap.ts` uses the public-product URL mapper, preventing the retired compact URL from being emitted.

## Verified defects and root causes

1. **Inquiry product identity:** The swing-beam, energy-saving electric, small electric, and foot-shear pages inherit the hydraulic-guillotine form description from cloned CMS content. The shared form receives an internal data slug and constructs `/products/${slug}`, so the small-electric page submits the retired compact path even though its public page is correct.
2. **Foot product name:** The shared renderer overrides the correct H1 with `Foot Shearing Machine` only for inquiry data, so the form identity does not match the public product name `Foot Operated Shearing Machine`.
3. **Copied image ALT:** Several material and component images on non-guillotine pages still describe a hydraulic guillotine shear. The copied values originate in cloned product-detail documents rather than the image files.
4. **Metadata differentiation:** Titles are mostly correct, but the series title and all descriptions differ from the approved keyword map. The metadata helper is the effective source for product output; the series route supplies a separate hard-coded default before CMS SEO overlay.
5. **Missing product-level additions:** The four non-foot pages have no Related Machines section. None of the five product pages has the requested product-specific FAQ section. Existing JSON-LD breadcrumbs are present, but no visible breadcrumb is rendered above the banner.
6. **Series selector evidence gap:** The published guillotine range includes 8,000 and 10,000 mm working lengths while the selector is capped lower. Recommendation behavior must not be expanded without a model-capability source and explicit manual-confirmation fallback.

## Data integrity findings

- **Manual Confirmation Required:** `Q11G-2 x 2000` and `Q11G-2 x 2500` both carry `3000` in the width field in `data/shearing-details.ts`. Project design notes and verification scripts explicitly preserve these values as unverified source data. No authoritative correction is present in the repository or its recorded history, so this task must not guess `2000` or `2500`.
- **Manual Confirmation Required:** The swing-beam table labels material strength as `MaterialStrength(kN/cm)` and uses `<=450`. The project source repeats this unit, but no authoritative document proves whether it should be `N/mm²`, `MPa`, or another unit. The value and label remain unchanged pending a verified datasheet.
- **Manual Confirmation Required:** Exact selector recommendations above its current confirmed range require an authoritative model-to-material/thickness/length database.

## Inquiry flow trace

`ProductDetailInquiry` creates the request payload. The inquiry API validates it, `InquiryService` stores the product ID/name/slug/source and prepends the product fields to the lead requirement, and `LeadNotificationService` renders that stored requirement in the email. Therefore the root fix belongs at the public identity boundary in the shared form/renderer; the API, database, email recipient, and email service do not need redesign. Tests must mock delivery and must not send a real email.

## Visual protection ruling

The current published order is Product Overview → Product Details → Core Advantages → Material Versatility → Technical Specifications → Optional Configurations (except foot) → Industry Applications → Related Machines where present → Request a Quote. It reflects later user-approved work and is protected even though an older list in the task document names Core Advantages before Product Details.

## Initial status

- **Fixed:** none at baseline.
- **Already Correct:** canonical routing, permanent redirects, public H1s, product schema safety, robots/sitemap mapping, foot options exclusion.
- **Manual Confirmation Required:** two Q11G width rows, swing-beam material-strength unit, selector recommendations beyond confirmed data.
- **Not Tested:** real email delivery by design; no customer email will be sent.
- **Blocked:** no Search Console access was supplied, so production index status and Google-selected canonical cannot be asserted.
