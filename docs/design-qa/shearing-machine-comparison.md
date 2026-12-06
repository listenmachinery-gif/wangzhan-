# Machine Comparison design QA

Date: 2026-12-02

- Reference: `/Users/zhangmingwei/Desktop/0b38822d-94b7-4dae-a9be-aa4c1a49c31c.png`
- Desktop evidence: `.playwright/screenshots/shearing-comparison-desktop.png`
- Mobile evidence: `.playwright/screenshots/shearing-comparison-mobile.png`

## Reference comparison

- Heading copy and left-aligned hierarchy remain unchanged from the existing module.
- Heading scale, description scale, green rule and spacing match the preceding Product Range module.
- The table uses the supplied six-column, six-row information architecture with no product imagery.
- The first header cell is equipment gray, machine headers use ZYRON green, row labels use neutral gray, and data rows alternate white and light gray.
- The supplied selection note appears centered below the table with two short green rules.
- The existing engineering recommendation CTA remains below the reference content.

## Responsive and accessibility review

- Desktop: all six columns are visible within the 1600px content area.
- Mobile: the table scrolls horizontally inside its own bounded region; the page itself does not need to widen.
- The scroll region is keyboard focusable and has a visible focus outline.
- Header cells use `scope="col"`; row labels use `scope="row"`.
- Reduced-motion behavior is unaffected because this module adds no non-essential motion.

final result: passed
