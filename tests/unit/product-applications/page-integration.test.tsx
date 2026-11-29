// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { PageRenderer } from "@/components/page-builder/PageRenderer";
import { DEFAULT_PRODUCT_APPLICATIONS_CONTENT } from "@/lib/product-applications/config";
import { getComponentDefinition } from "@/lib/page-builder/registry";
import { pageDocumentSchema, type PageDocument } from "@/lib/page-builder/schema";

afterEach(cleanup);

describe("Product Applications page-builder integration", () => {
  it("registers and validates the module through the existing page-builder schema", () => {
    const definition = getComponentDefinition("PRODUCT_APPLICATIONS");
    const document: PageDocument = {
      schemaVersion: 1,
      nodes: [{
        id: "products-applications",
        type: "PRODUCT_APPLICATIONS",
        placement: "REPLACE_LEGACY",
        content: DEFAULT_PRODUCT_APPLICATIONS_CONTENT,
      }],
    };

    expect(definition?.contentSchema.safeParse(definition.defaultContent).success).toBe(true);
    expect(pageDocumentSchema.safeParse(document).success).toBe(true);
  });

  it("server-renders the Applications preview from a page-builder node", () => {
    const document: PageDocument = {
      schemaVersion: 1,
      nodes: [{ id: "products-applications", type: "PRODUCT_APPLICATIONS", content: DEFAULT_PRODUCT_APPLICATIONS_CONTENT }],
    };

    const { container } = render(<PageRenderer document={document} />);

    expect(container.querySelector('[data-page-component="PRODUCT_APPLICATIONS"]')).toBeInTheDocument();
    expect(screen.getByTestId("product-applications")).toBeInTheDocument();
    expect(screen.getAllByTestId("application-card")).toHaveLength(6);
  });

  it("places Applications immediately after Featured Machines on the Products page", () => {
    const source = readFileSync(join(process.cwd(), "app/(site)/products/page.tsx"), "utf8");
    const jsxStart = source.indexOf("return (");
    const featured = source.indexOf("<FeaturedMachines", jsxStart);
    const applications = source.indexOf("<ProductApplications", featured);
    const afterLegacy = source.indexOf('<ManagedPageSections slug="products" placement="AFTER_LEGACY"', applications);

    expect(featured).toBeGreaterThan(jsxStart);
    expect(applications).toBeGreaterThan(featured);
    expect(afterLegacy).toBeGreaterThan(applications);
    expect(source).toContain('node.type === "PRODUCT_APPLICATIONS"');
    expect(source).toContain("productApplicationsContentSchema.safeParse");
  });
});
