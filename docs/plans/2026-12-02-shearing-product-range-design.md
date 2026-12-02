# Shearing Product Range Design

## Goal

Rebuild the Shearing Machines `PRODUCT RANGE` section from the supplied HTML reference while preserving the existing five products, real product links, sticky navigation, and surrounding modules.

## Visual direction

- Keep the reference's dark industrial section, vertical five-item story, numbered sequence, positioning copy, highlight list, quote action, and per-machine detail action.
- Replace the reference's opaque rounded cards with restrained transparent glass panels: a low-opacity white surface, fine border, subtle inner highlight, and shallow blur.
- Place a soft `#80C900` radial light behind each transparent machine image. The effect must stay behind the asset and must not recolor, crop, or distort the machine.
- Match the preceding Overview section's hierarchy: a 45–54px module heading on desktop, corresponding eyebrow scale, and compact readable body copy.
- Use the five supplied transparent PNGs in the supplied order. Images use `object-fit: contain` and remain fully visible.

## Responsive behavior

- Desktop: five vertically stacked two-column glass cards, machine on the left and copy/actions on the right. A slim dot rail links to each machine.
- Tablet/mobile: cards become single-column, machine first and copy second; the dot rail is hidden; no horizontal scrolling or clipped machines.

## CMS behavior

- Continue using the existing Product Range module and media library instead of adding a separate admin page.
- Make the green heading phrase and each card's detail-button label independently editable.
- Keep every card's image, ALT, name, positioning, description, highlights, product link, and ordering editable.
- Add a dedicated `STACKED_GLASS` layout option so other category layouts remain unchanged.
- Upgrade only the exact legacy Shearing Product Range configuration at render/edit time, preserving intentionally edited and non-Shearing content.

## Verification

- Unit coverage for defaults, legacy upgrade, SSR heading/link output, and admin controls.
- Lint, typecheck, focused tests, production build.
- Desktop and mobile screenshots before deployment.
