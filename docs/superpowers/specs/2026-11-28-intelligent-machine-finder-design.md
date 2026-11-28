# Products Intelligent Machine Finder Design

## Scope

Replace the three independent areas below the existing Products hero/category tabs with one integrated machine finder. The hero composition, copy, machine layers, category tabs, header, footer, public product URLs and SEO structure stay unchanged.

The integrated finder must:

- follow the active hero category without navigation or refresh;
- show all published products in the active category by default;
- search product names, model names and managed aliases;
- load product-specific specification fields dynamically;
- recommend at most one verified model from one capability envelope;
- return an engineering-review state instead of fabricating a model;
- preserve server-rendered product links and usable no-JavaScript content;
- expose editable settings, fields, aliases, capability envelopes and import tools in Admin.

## Public interaction model

`ProductsMachineFinderExperience` owns the selected hero category and finder state. It renders the existing `ProductExplorer` in controlled mode with its legacy product carousel disabled, then renders `IntelligentMachineFinder` immediately below the eight tabs.

The finder has three compatible entry paths:

1. Category selection: shows every published product belonging to the active category.
2. Name/model search: ranks exact model, exact product and exact alias matches before partial matches.
3. Specification selection: validates required values and evaluates every hard condition against a single verified capability envelope. It chooses one model using configured priority, least normalized slack and a stable identifier tie-break.

The hero buttons retain their visual design. “Explore Machines” scrolls to category results. “Find My Machine” scrolls to specification mode and focuses its first input.

## Data model

Existing `Product`, `ProductModel`, `SpecificationTemplate`, `SpecificationField`, `SpecificationValue` and `MediaAsset` records remain authoritative. Machine Finder adds configuration around them instead of creating duplicate products/models:

- `MachineFinderSettings`: draft and published global content/configuration.
- `MachineFinderProductConfig`: per-product enablement, display copy and draft/published state.
- `MachineSelectionField`: ordered dynamic inputs and operators.
- `MachineCapabilityEnvelope`: a verified, material/configuration-specific set of matching criteria for one real product model.
- `MachineSearchAlias`: managed search terms for categories, products and models.
- `MachineFinderEvent`: privacy-safe finder analytics.

All existing models begin unverified. They cannot be recommended until a capability envelope is explicitly verified. This prevents independent maximum values being combined into an impossible machine recommendation.

## Admin and import

Admin adds “Machine Finder / 智能设备选型” under content operations. The page provides global settings, product mapping, ordered dynamic fields, real model/capability management, aliases and import/export diagnostics.

The seed importer is idempotent and dry-run by default. It maps current database categories/products and creates draft configuration only when explicitly applied. Excel import performs a preflight before any write and reports missing products, unknown fields, invalid units, duplicates and unverified records.

The referenced seed JSON and 12-sheet workbook are not present in the supplied files. The implementation therefore provides compatible import paths while deriving safe drafts only from existing real catalogue records.

## Safety and delivery

The change uses an additive migration only. It does not delete legacy data, overwrite published values or deploy to production without separate authorization. Verification includes unit tests for search and envelope matching, component behavior, type checking, linting and a production build.
