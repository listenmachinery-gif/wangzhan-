// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { PageRenderer } from "@/components/page-builder/PageRenderer";
import { DEFAULT_FEATURED_MACHINES_CONTENT } from "@/lib/featured-machines/config";
import { getComponentDefinition } from "@/lib/page-builder/registry";
import { pageDocumentSchema, type PageDocument } from "@/lib/page-builder/schema";

afterEach(cleanup);

describe("Featured Machines page-builder integration", () => {
  it("registers and validates the module through the existing page-builder schema", () => {
    const definition = getComponentDefinition("FEATURED_MACHINES");
    const document: PageDocument = {
      schemaVersion: 1,
      nodes: [{
        id: "products-featured-machines",
        type: "FEATURED_MACHINES",
        placement: "REPLACE_LEGACY",
        content: DEFAULT_FEATURED_MACHINES_CONTENT,
      }],
    };

    expect(definition?.contentSchema.safeParse(definition.defaultContent).success).toBe(true);
    expect(pageDocumentSchema.safeParse(document).success).toBe(true);
  });

  it("server-renders the approved module preview from a page-builder node", () => {
    const document: PageDocument = {
      schemaVersion: 1,
      nodes: [{
        id: "products-featured-machines",
        type: "FEATURED_MACHINES",
        content: DEFAULT_FEATURED_MACHINES_CONTENT,
      }],
    };

    const { container } = render(<PageRenderer document={document} />);

    expect(container.querySelector('[data-page-component="FEATURED_MACHINES"]')).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Built for Performance." })).toBeInTheDocument();
    expect(screen.getAllByTestId("featured-machine-card")).toHaveLength(3);
  });

  it("places Featured Machines after the unchanged first module and before after-legacy content", () => {
    const source = readFileSync(join(process.cwd(), "app/(site)/products/page.tsx"), "utf8");
    const jsxStart = source.indexOf("return (");
    const explorer = source.indexOf("<ProductsMachineFinderExperience", jsxStart);
    const featured = source.indexOf("<FeaturedMachines", explorer);
    const afterLegacy = source.indexOf('<ManagedPageSections slug="products" placement="AFTER_LEGACY"', explorer);

    expect(explorer).toBeGreaterThan(jsxStart);
    expect(featured).toBeGreaterThan(explorer);
    expect(afterLegacy).toBeGreaterThan(featured);
    expect(source.slice(explorer, featured)).toContain("finderContent={finderData.content}");
    expect(source.slice(explorer, featured)).toContain('nodeId={explorerNode?.id ?? "products-explorer-default"}');
  });
});
