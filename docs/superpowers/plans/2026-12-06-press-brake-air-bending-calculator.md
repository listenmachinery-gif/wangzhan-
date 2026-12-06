# Press Brake Air-Bending Calculator Implementation Plan

**Goal:** Replace the current multi-mode engineering tool with one focused, production-ready air-bending force calculator matching the supplied reference image and ZYRON brand system.

## Constraints

- Keep the calculator inside the existing Bending Machines selector module and preserve its H2 hierarchy.
- Support Air Bending only; remove Bottoming, Coining, unit switching, safety margin, copying, printing, educational cards and calculator FAQ from the rendered module.
- Preserve the existing production gate in its closed state; do not publish or deploy.
- Keep Shearing selector behavior unchanged.

## Tasks

- [ ] Add a pure force-calculation module with exact formula, validation, defaults, material strengths, V = 8 × S suggestion and ratio warning.
- [ ] Add failing unit tests for the exact default result, proportional behavior and invalid inputs.
- [ ] Build `PressBrakeBendingForceCalculator` with the supplied 45/55 layout, responsive engineering SVG, accessible form, stale-result behavior and reset.
- [ ] Replace the Bending calculator content with the new English copy while retaining backwards-compatible schema parsing.
- [ ] Add interaction tests for material defaults, custom tensile strength, manual V preservation, reset and validation.
- [ ] Update shared rendering/admin expectations without changing Shearing behavior.
- [ ] Run full unit/integration regression, typecheck, lint, production build and visual QA against the reference.
