# Press Brake Tonnage Calculator Design

## Intent

Replace only the Bending Machines category page's existing Smart Machine Selector UI with a real press-brake tonnage calculator. Keep the current module position, `#machine-selector` anchor, sticky-navigation entry, category-page H1, surrounding modules, and all other category selectors unchanged.

## Goals

- Calculate bending force from material UTS, thickness, bend length, V-die opening, bending method, and safety margin using the supplied engineering formula.
- Support metric and imperial display without changing the stored physical quantity.
- Recommend Minimum, Optimal, and Maximum V-die openings from a maintainable lookup table rather than a single `8 × thickness` rule.
- Support real-time results, explicit Calculate and Reset actions, copy results, copy shareable URL, printing, validation, and URL restoration.
- Render explanatory content and calculator FAQs in the initial HTML.
- Keep user-facing copy and calculator configuration editable in the existing category-page CMS.
- Publish the module through an idempotent, production-gated script.

## Non-goals

- Do not create a separate calculator route or replace the category page's unique H1 or metadata.
- Do not change the Shearing Machines selector or selectors on the remaining six category pages.
- Do not invent ZYRON machine models, tonnage ratings, working lengths, tooling capacities, or matching claims. Until verified machine capacity data is available to this module, show the specified engineering-contact fallback.
- Do not copy HARSLE branding, images, logo, or proprietary copy.

## Constraints

- Next.js App Router, React, TypeScript, existing CSS and CMS architecture.
- Internal calculation units are millimetres, MPa, and kN.
- Formula: `F(kN) = 1.42 × UTS × t² × L / (1000 × V)` multiplied by the selected method coefficient (Air 1, Bottoming 3, Coining 6).
- Metric tons use `F / 9.80665`; US tons use `F × 1000 / 8896.443230521`.
- Air-bend radius is `0.16 × V`; minimum flange is `0.78 × V`. Radius is not presented as an actual result for Bottoming or Coining.
- Safety margin is editable from 0% through 30%, defaulting to 25%.
- Inputs that are empty, zero, negative, non-finite, or outside configured limits do not produce a result.

## Approaches considered

1. **Replace the shared selector component for every category.** Rejected because it would break seven unrelated category pages and does not match the request's Bending Machines scope.
2. **Create a standalone calculator page and link to it.** Rejected because the user explicitly asked to transform the existing module and preserve the category-page flow.
3. **Add a CMS-selected calculator layout to the existing selector module.** Chosen. The same page-node type and anchor remain intact, the Bending page receives calculator content, and all other pages continue rendering the legacy selector.

## Architecture

- A static data module owns material reference values, V-die lookup rows, and method coefficients.
- A pure calculation/state module owns validation, unit conversion, calculation, URL serialization, and URL restoration.
- A dedicated client component owns controlled inputs and browser actions. It receives CMS content and contains no machine-capacity invention.
- The selector section chooses between the legacy selector and the calculator from a schema-backed `layout` field.
- A Bending-specific document transformer and publication script update only the `CATEGORY_SHEARING_SELECTOR` node on `series-bending-machines`.

## UI

- Existing dark selector header remains, with `Press Brake Tonnage Calculator` as H2.
- Desktop: 48/52 input/results layout; mobile: one column.
- Input panel uses `#F5F6F7`; results use white; green `#80C900` is limited to selection, actions, and key accents.
- The result panel always shows required force, force per length, V opening, V/thickness ratio, estimated radius or method-specific note, minimum flange, and recommended capacity.
- A restrained recommendation panel follows results and links to `#get-a-quote`.
- Educational sections and calculator FAQs render below the calculator with H3/H4 hierarchy.

## CMS

- Existing module-level fields remain editable.
- New calculator copy, source note, safety-margin defaults/range, recommendation copy/link, educational sections, and FAQs are nested editable fields in the existing category-page editor.
- Material strengths, V-die chart, and method coefficients are maintainable source data and are not duplicated into page content.

## Verification

- Pure tests cover the supplied 450 MPa / 3 mm / 1000 mm / 24 mm example, all methods, units, custom UTS, margins, invalid inputs, die lookup, URL round-trip, and reset defaults.
- UI tests cover live updates, unit switching, custom die persistence, reset, copy text/link, and invalid-state suppression.
- Integration tests cover idempotent publication and preservation of all non-selector modules.
- Typecheck, lint, unit suite, integration test, production build, and desktop/mobile browser checks are required before publication.
