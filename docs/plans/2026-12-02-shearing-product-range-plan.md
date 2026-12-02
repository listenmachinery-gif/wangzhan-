# Shearing Product Range Implementation Plan

1. Extend the Product Range schema with an optional highlighted heading phrase, per-card detail labels, and a dedicated stacked-glass layout. Add focused failing tests.
2. Add the five supplied transparent PNG assets, update Shearing defaults, and implement a narrowly scoped legacy-content upgrader used by both public rendering and the editor.
3. Build the responsive stacked glass renderer, green machine backlight, dot navigation, and accessible full-card links without affecting other category layouts.
4. Update the existing category-page editor so all new text, media, order, links, and layout settings remain editable in the same Product Range module.
5. Run focused tests, lint, typecheck, production build, and local desktop/mobile visual checks. Deliver screenshots for confirmation; do not deploy in this task.
