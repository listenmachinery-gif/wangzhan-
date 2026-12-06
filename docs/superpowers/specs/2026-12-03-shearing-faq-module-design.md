# Shearing Machine FAQ Module Design

## Scope

Add one reusable `CATEGORY_FAQ` module immediately after `CATEGORY_SHEARING_SELECTOR` on the Shearing Machines series page. Preserve every existing module and global element.

## Data and persistence

- Version the supplied six-category, thirty-question JSON in the repository.
- Map it into the existing Page Builder document model so draft, preview, publish, delete, enable/disable and ordering continue to use the current database and permissions.
- Keep `internalNote` in CMS data only; never render it in public HTML or structured data.
- Make insertion idempotent by recognizing the existing FAQ node before adding one.

## Rendering

- Server-render all published questions and answers, including collapsed answers.
- Use a client interaction layer for search, topic navigation, IntersectionObserver highlighting, multi-open accordion state and expand/collapse all.
- Use the supplied industrial visual direction: restrained light background, fine rules, 25/75 desktop layout, compact green accents and a dark CTA band.
- On mobile, switch to one column and a horizontally scrollable topic navigation without page overflow.

## Links

- `Talk to an Engineer` links to `/contact?category=shearing-machines`.
- `Find Your Machine` links to `#machine-selector`.

## Compatibility

Upgrade legacy flat FAQ content at render/edit/SEO boundaries so existing category pages remain valid.
- Generate FAQPage JSON-LD from enabled published questions only.

## Verification

- Unit-test import fidelity, ordering/idempotency, renderer semantics/interactions, SEO output and CMS editing.
- Update series-document and E2E expectations.
- Run focused tests, typecheck, lint and production build before deployment.
