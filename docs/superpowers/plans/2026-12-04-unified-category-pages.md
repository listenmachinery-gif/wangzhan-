# Unified Product Category Pages — Implementation Plan

1. Add a reusable machine-showcase hero layout flag without changing existing documents.
2. Generate the seven non-shearing default documents in the same ten-module order as Shearing Machines, using their own category profile and products.
3. Validate every generated module through the existing page schemas and expose all fields through the current recursive CMS editor.
4. Add focused unit tests for structure, category isolation, images, editable fields, and schema validity.
5. Add a gated, idempotent production publisher for the seven category pages and wire it into the production build.
6. Run focused tests, the full test suite, type checking, linting, production build, and responsive browser checks.
7. Deploy to production, verify all seven live routes and sticky navigation, then close the one-time publication gate.

