# Products Intelligent Machine Finder Implementation Plan

1. Add failing tests for deterministic alias search, category filtering, incomplete input, verified single-envelope matching, priority/slack ranking and review-required outcomes.
2. Add pure Machine Finder types, search ranking and matching engine until the tests pass.
3. Make the existing Products hero controllable without changing its default appearance; add button callbacks and remove the legacy carousel only for the public Products page.
4. Build the integrated finder and a client experience wrapper; wire server-derived catalogue/model data into it and remove the two standalone public modules.
5. Add responsive, accessible finder styles, keyboard focus, server-rendered product links and inquiry-context handoff.
6. Add additive Prisma models/migration for settings, product config, dynamic fields, aliases, capability envelopes and events.
7. Add repository/service/API support with permission checks, optimistic versioning, validation and audit logs.
8. Add the bilingual Admin Machine Finder editor, ordered field/config editing, preflight import/export and preview/publish controls.
9. Add a dry-run-by-default, idempotent catalogue draft seed/import utility; never fabricate models or overwrite modified records.
10. Run targeted tests, full tests, type checking, linting and production build; inspect the rendered desktop/mobile page. Do not run production migration or deployment without separate authorization.
