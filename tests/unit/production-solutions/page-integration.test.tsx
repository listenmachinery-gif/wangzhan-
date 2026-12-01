// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { PageRenderer } from "@/components/page-builder/PageRenderer";
import { DEFAULT_PRODUCTION_SOLUTIONS_CONTENT } from "@/lib/production-solutions/config";
import { getComponentDefinition } from "@/lib/page-builder/registry";
import { pageDocumentSchema, type PageDocument } from "@/lib/page-builder/schema";

afterEach(cleanup);

describe("Production Solutions page-builder integration", () => {
  it("registers and validates the module through the existing page-builder schema", () => {
    const definition = getComponentDefinition("PRODUCT_PRODUCTION_SOLUTIONS");
    const document: PageDocument = {
      schemaVersion: 1,
      nodes: [{
        id: "products-production-solutions",
        type: "PRODUCT_PRODUCTION_SOLUTIONS",
        placement: "REPLACE_LEGACY",
        content: DEFAULT_PRODUCTION_SOLUTIONS_CONTENT,
      }],
    };

    expect(definition?.contentSchema.safeParse(definition.defaultContent).success).toBe(true);
    expect(pageDocumentSchema.safeParse(document).success).toBe(true);
  });

  it("renders the Production Solutions preview from a page-builder node", () => {
    const document: PageDocument = {
      schemaVersion: 1,
      nodes: [{ id: "products-production-solutions", type: "PRODUCT_PRODUCTION_SOLUTIONS", content: DEFAULT_PRODUCTION_SOLUTIONS_CONTENT }],
    };

    const { container } = render(<PageRenderer document={document} />);

    expect(container.querySelector('[data-page-component="PRODUCT_PRODUCTION_SOLUTIONS"]')).toBeInTheDocument();
    expect(screen.getByTestId("production-solutions")).toBeInTheDocument();
  });

  it("places Production Solutions immediately after Applications on the Products page", () => {
    const source = readFileSync(join(process.cwd(), "app/(site)/products/page.tsx"), "utf8");
    const jsxStart = source.indexOf("return (");
    const applications = source.indexOf("<ProductApplications", jsxStart);
    const solutions = source.indexOf("<ProductionSolutions", applications);
    const afterLegacy = source.indexOf('<ManagedPageSections slug="products" placement="AFTER_LEGACY"', solutions);

    expect(applications).toBeGreaterThan(jsxStart);
    expect(solutions).toBeGreaterThan(applications);
    expect(afterLegacy).toBeGreaterThan(solutions);
    expect(source).toContain('node.type === "PRODUCT_PRODUCTION_SOLUTIONS"');
    expect(source).toContain("productionSolutionsContentSchema.safeParse");
  });

  it("redirects the legacy module route into the unified Products page editor", () => {
    const route = readFileSync(join(process.cwd(), "app/admin/production-solutions/page.tsx"), "utf8");
    const sidebar = readFileSync(join(process.cwd(), "components/admin/AdminSidebar.tsx"), "utf8");
    const editorRoute = readFileSync(join(process.cwd(), "app/admin/pages/[id]/edit/page.tsx"), "utf8");

    expect(route).toContain('redirect("/admin/products-page")');
    expect(sidebar).toContain('href: "/admin/products-page"');
    expect(editorRoute).toContain("sanitizeProductsPageDocument");
  });
});
