# Fiber Laser Cutting Power Calculator Implementation Plan

**Goal:** Replace the laser-cutting category page's generic smart selector with a data-backed power calculator that never fabricates process parameters and remains editable through the existing authenticated category-page CMS.

**Architecture:** Keep the calculator configuration inside the existing database-persisted `SitePage` document so draft, preview, publish, permissions, and version history continue to work without a second admin system. Store the published 10-tier power reference table separately from exact process records. A pure selector function returns `supported` only for an exact enabled verified process record; chart-only matches return `reference-only` with every unsupported process parameter set to `null`.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Zod, Tailwind/CSS modules already used by category pages, Vitest, Testing Library.

---

## 1. Audit and document the data boundary

- Add `docs/laser-calculator-source-audit.md`.
- Record the public reference table as 10 power tiers / 40 material-capacity cells.
- Record that the observed public calculator derives speed, pressure, nozzle, focus, and cutting height with script formulas rather than a verifiable process-record dataset.
- Record the current ZYRON full-process and verified-process counts as zero.
- Explain `published`, `observed`, `verified`, and `unverified`, and prohibit publishing calculated fields as verified process data.

## 2. Define the data contract and defaults

- Extend the category selector schema with `LASER_POWER_CALCULATOR`.
- Add strict schemas for materials, reference rows, process records, active hardware configuration, defaults, and editable UI copy.
- Add `lib/category-page/laser-power-calculator.ts` containing the 10-tier reference table, default material/gas matrix, empty process-record collection, and a conservative upgrade helper for existing laser selector content.
- Apply the default laser calculator only to `laser-cutting-machines`; preserve all other categories.

## 3. Implement the pure selector with tests first

- Add failing unit tests for validation, material/gas compatibility, smallest supporting reference power, unsupported ranges, default Mild Steel / 6 mm / Oxygen / Balanced behavior, exact verified-record matching, incomplete records, hardware isolation, disabled records, and no performance-step guessing.
- Implement `lib/laser-calculator/selectLaserParameters.ts`.
- Return nullable process fields and clear status/message values; never compute speed, pressure, nozzle, focus, or cutting height.

## 4. Build the calculator interface with tests first

- Add component tests for the four inputs, validation, reference-only output, Data unavailable fields, live selection reset, Calculate, and Reset.
- Add `FiberLaserPowerCalculator` with the required 42/58 desktop layout and stacked mobile layout.
- Add the new branch in `SelectorSection` and scoped styles in `category-page.css`.
- Keep only Calculate and Reset actions and the six required result rows.

## 5. Add existing-CMS maintenance controls

- Add a dedicated `LaserPowerCalculatorEditor` in the existing category module editor.
- Support editing module copy, enabled state, power list, material/gas availability, defaults, active source/head/nozzle configuration, and complete process-record CRUD/status/source metadata.
- Continue using existing page permissions, draft/preview/publish workflow, database persistence, and versioning.

## 6. Integrate, verify, and publish

- Add category document, schema, rendering, and publication tests.
- Run focused Vitest suites, TypeScript, lint, and production build.
- Verify no unrelated module content changed and mobile has no horizontal overflow.
- Commit and push the scoped changes for deployment, then verify the public laser-cutting page.
