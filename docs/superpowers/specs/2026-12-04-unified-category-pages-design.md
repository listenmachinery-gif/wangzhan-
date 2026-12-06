# Unified Product Category Pages — Design Specification

## Objective

Use the published Shearing Machines category page as the structural and visual template for the seven remaining product category pages while keeping every category's copy, imagery, products, links, and module settings independently editable in the existing CMS.

## Scope

The upgraded categories are Bending Machines, Laser Cutting Machines, Plate Rolling Machines, Press Machines, Rectangular Duct Production, Round Duct Production, and Shredders.

Each page uses the same ten-module order as Shearing Machines:

1. Hero
2. Sticky section navigation
3. Overview
4. Product Range
5. Machine Comparison
6. Smart Machine Selector
7. Core Components
8. FAQ
9. Industry Applications
10. Request a Quote

The sticky navigation is generated from the enabled modules and remains fixed while scrolling. The selector is intentionally retained as an editable placeholder for every category; its matching engine remains the current shearing implementation until category-specific data is supplied.

## Content and CMS behavior

- Existing category and product records supply the initial category-specific copy and images.
- Hero copy and the right-side machine image are editable.
- Overview copy, diagram image, and annotations are editable.
- Product cards, images, model labels, descriptions, links, and buttons are editable.
- Comparison table, selector copy, core component content, FAQ, applications, and inquiry copy are editable.
- The existing page builder continues to support visibility, deletion, insertion, and ordering.
- Publication creates independent page documents; editing one category does not change another.

## Release behavior

The release publisher replaces the seven published category documents with validated independent documents, records a new page version and audit entry for each changed page, and is idempotent. The Shearing Machines page is not changed.

