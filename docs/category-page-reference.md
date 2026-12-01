# Category Page Reference Analysis

Reference: <https://www.harsle.com/shearing-machine/>

Analysis date: 2026-12-01

## Capture status

The reference URL is publicly readable and its semantic document structure was inspected. Automated Chromium capture at 1920×1080, 1440×900, 1280×800, 768×1024 and 390×844 was attempted after scrolling the full document to trigger lazy loading. The site returned its security-verification page to the automated browser at every viewport, so production DOM geometry and computed CSS could not be measured reliably.

Evidence screenshots are stored outside the repository under:

`/Users/zhangmingwei/.codex/visualizations/2026/11/14/01a1d9f5-6fe8-7d23-861e-24764e9c9ebb/category-reference/`

This limitation means the implementation must not be described as a pixel-perfect clone. The implementation follows the verified content hierarchy and interaction model below, uses adjustable design tokens, and keeps every section independently configurable so geometry can be calibrated when an unobstructed reference capture becomes available.

## Verified module order

1. Hero banner with category label, H1, description, quote CTA, video CTA and statistics.
2. Sticky in-page navigation.
3. Machine overview with explanatory copy, equipment image and technical facts.
4. Product series cards with media, feature bullets and two CTAs.
5. Why choose the manufacturer tabbed advantages.
6. Industry application cards.
7. Selection guide with naming guidance, technical notes and comparison table.
8. Tooling and accessories feature.
9. Global success stories with highlighted story, statistics, tabs and filters.
10. FAQ accordion with expand/collapse controls.
11. Knowledge/resources cards.
12. Request-a-quote section and form.

## Verified interaction behavior

- Sticky navigation links scroll to published section anchors and show the active section.
- Product cards contain a video trigger, detail link and quote action.
- Advantage tabs replace the detailed content without automatic rotation.
- Stories support tab selection, equipment/country filters and incremental loading.
- FAQ supports individual disclosure plus expand-all/collapse-all actions.
- Video actions open a modal and stop playback when closed.
- Quote actions scroll to the inquiry section and preserve product/category context.

## Verified semantic hierarchy

- One category H1 in the hero.
- Section headings use H2.
- Product, advantage, application, story, FAQ and resource titles use H3.
- Publicly visible FAQ answers are present in the server-rendered document.
- Product cards and resources use crawlable links.

## Implementation geometry baseline

Because reference computed styles were blocked, these values are an adjustable ZYRON baseline rather than claimed reference measurements:

| Token | Desktop | Tablet | Mobile |
| --- | ---: | ---: | ---: |
| Content max width | 1440px | 100% | 100% |
| Section horizontal padding | 32px | 28px | 20px |
| Section vertical padding | 96px | 72px | 56px |
| Section title | 56px | 44px | 34px |
| Body size | 16px | 16px | 15px |
| Card gap | 24px | 20px | 16px |
| Sticky navigation height | 64px | 60px | 52px |
| Card radius | 4px | 4px | 4px |

Brand tokens remain `#80C900` and `#595E66`; dark sections use `#202328`, light sections use `#F5F6F7`, and dividers use `#E3E5E8`.

## Responsive observations to preserve

- Desktop uses wide image-led layouts and multi-column product/application grids.
- Tablet reduces copy/image ratios and allows two-column grids.
- Mobile stacks image before copy, keeps technical tables horizontally scrollable and turns the sticky navigation into a horizontal scroller.
- Hero media, videos and product images must use controlled `object-fit` behavior without distortion.
- No viewport may produce document-level horizontal overflow.

## Source restrictions

No reference-site branding, copy, images, claims, customer reviews, statistics or technical values are reused. Only public layout hierarchy and interaction patterns inform the ZYRON implementation.
