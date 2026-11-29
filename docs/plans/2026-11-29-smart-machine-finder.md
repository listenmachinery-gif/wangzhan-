# Smart Machine Finder implementation plan

1. Define a published, database-backed Smart Machine Finder document with eight dimensions, 63 options, safe relation states, search aliases, and editable copy.
2. Add matching and search unit tests first, including cross-dimension AND logic, same-dimension OR logic, unverified handling, and category mappings.
3. Replace the current simple Products finder with the responsive eight-dimension interface shown in the references, while using real catalogue product images in Matching Machines.
4. Rework the existing admin Machine Finder page so copy, dimensions, options, ordering, visibility, aliases, product relations, draft/publish state, and analytics are editable.
5. Seed/publish the default configuration idempotently, preserve all existing Products content, and add event tracking.
6. Run unit, integration, type, build, and browser design checks; write `design-qa.md`; then commit, push, merge, deploy, and verify production.
