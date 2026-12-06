import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { buildApplicationsContentDrafts } from "@/lib/applications/content-defaults";
import { parseApplicationContentDocument } from "@/lib/applications/content-schema";
import { parseApplicationsDataset } from "@/lib/applications/dataset-schema";

const dataset = parseApplicationsDataset(JSON.parse(readFileSync(
  resolve(process.cwd(), "prisma/data/applications/zyron-applications-v1.json"),
  "utf8",
)));
const drafts = buildApplicationsContentDrafts(dataset);

describe("Applications editable content defaults", () => {
  it("creates every route family and every supplied taxonomy page", () => {
    const counts = Object.groupBy(drafts, (draft) => draft.entityType);

    expect(counts.HUB).toHaveLength(1);
    expect(counts.INDUSTRY_DIRECTORY).toHaveLength(1);
    expect(counts.INDUSTRY).toHaveLength(22);
    expect(counts.PRODUCT).toHaveLength(389);
    expect(counts.PROCESS_DIRECTORY).toHaveLength(1);
    expect(counts.PROCESS).toHaveLength(14);
    expect(counts.SOLUTION).toHaveLength(1);
    expect(new Set(drafts.map((draft) => draft.pathname)).size).toBe(drafts.length);
    drafts.forEach((draft) => expect(parseApplicationContentDocument(draft.content)).toEqual(draft.content));
  });

  it("keeps all 392 source product memberships inside canonical product drafts", () => {
    const productDrafts = drafts.filter((draft) => draft.entityType === "PRODUCT");
    const memberships = productDrafts.flatMap((draft) => draft.content.provenance.sourceMembershipIds);

    expect(memberships).toHaveLength(392);
    expect(new Set(memberships).size).toBe(392);
    expect(memberships).toEqual(expect.arrayContaining(dataset.products.map((product) => product.product_id)));
  });

  it("creates distinct source-grounded industry copy and all 14 process drafts", () => {
    const industries = drafts.filter((draft) => draft.entityType === "INDUSTRY");
    const processes = drafts.filter((draft) => draft.entityType === "PROCESS");

    expect(new Set(industries.map((draft) => draft.content.title)).size).toBe(22);
    expect(new Set(industries.map((draft) => draft.content.intro)).size).toBe(22);
    expect(processes.map((draft) => draft.entityId)).toEqual(["S", "L", "P", "B", "F", "R", "H", "D", "C", "W", "X", "RF", "ST", "VG"]);
  });

  it("makes hero, blocks, FAQs, CTAs, and SEO editable without review-image placeholders", () => {
    for (const draft of drafts) {
      const { content } = draft;
      expect(content.hero.src).toMatch(/^\//);
      expect(content.hero.alt.length).toBeGreaterThan(4);
      expect(content.sections.length).toBeGreaterThan(0);
      expect(content.sections.every((section) => typeof section.visible === "boolean" && Number.isInteger(section.order))).toBe(true);
      expect(content.faqs.length).toBeGreaterThan(0);
      expect(content.cta.primary.href).toMatch(/^\//);
      expect(content.seo.canonical).toBe(draft.pathname);
      expect(content.seo.title.length).toBeGreaterThan(10);
      expect(content.seo.description.length).toBeGreaterThan(40);

      const serialized = JSON.stringify(content);
      expect(serialized).not.toMatch(/design-reviews|stage\s*1|ai imagery placeholder/i);
      expect(serialized).not.toMatch(/\b(?:guaranteed roi|\d+% faster|\d+ years experience|installed machines)\b/i);
    }
  });
});
