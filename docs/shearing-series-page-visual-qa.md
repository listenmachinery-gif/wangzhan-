# Shearing Machines Series Page — Visual QA

Date: 2026-12-02

## Verified layouts

- Desktop: 1920×1080, 1440×900 and 1280×800
- Tablet: 768×1024
- Mobile: 390×844

## Results

- The sticky anchor navigation uses the seven document module names and remains horizontally scrollable on narrow screens.
- No document-level horizontal overflow occurs at any verified viewport.
- The hero, overview, five-machine showcase, comparison table, engineering cards, industry cards and selection guide render in the required order.
- The product showcase and comparison table use intentional horizontal scrolling on narrow screens so content is not compressed or clipped.
- Real ZYRON machine and application images retain their proportions without stretching.
- Product cards, comparison products and consultation calls to action retain working links and keyboard focus behavior.
- Desktop and mobile screenshots show no overlapping headings, clipped calls to action or unreadable contrast.

## Evidence

- `.playwright/screenshots/category-pages/desktop-1920.png`
- `.playwright/screenshots/category-pages/desktop-1440.png`
- `.playwright/screenshots/category-pages/desktop-1280.png`
- `.playwright/screenshots/category-pages/tablet-768.png`
- `.playwright/screenshots/category-pages/mobile-390.png`
