import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { PageDocument } from "@/lib/page-builder/schema";
import { FOLDING_V2_FINGERPRINT, foldingIcons, foldingSeriesCodes, isFoldingMachine, normalizePneumaticModel } from "@/lib/product-detail/folding";
import { productDetailPageContentSchema } from "@/lib/product-detail/schema";

type TextItem = { title: string; text: string };
type PhotoItem = TextItem & { image: string };
type IconItem = TextItem & { svg: string };

type FoldingPage = {
  seriesCode: string; url: string; h1: string;
  hero: { image: string; eyebrow: string; headline: string; lead: string; badges: string[] };
  overview: { title: string; paragraphs: string[]; points: IconItem[] };
  details: { title: string; intro: string; layout: "machine-list" | "photo-grid"; items: (TextItem & { image?: string })[] };
  advantages: { title: string; intro: string; items: IconItem[] };
  parts: { title: string; intro: string; items: (TextItem & { image?: string; presentation?: string })[] };
  specifications: { title: string; intro: string; referenceTable: string[][] };
  industries: { title: string; intro: string; items: PhotoItem[] };
  faqTitle: string; faq: { question: string; answer: string }[];
  related: { id: string; text: string }[];
  quote: { title: string; intro: string; notice: string; placeholder: string };
  seo: { title: string; description: string; image: string };
};

type Kit = {
  deliveryMode: string;
  pages: Record<string, FoldingPage>;
  common: { partsNote: string; specNote: string; quoteLabel: string; relatedTitle: string; quoteBenefits: IconItem[] };
  media: Record<string, { url?: string; alt: string; role: string }>;
};

type Snapshot = { id: string; slug: string; name: string; version: number; publishedVersion: number; status: string; publishedContent: PageDocument };

function read<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8"));
}

function heading(eyebrow: string, title: string, description = "") {
  return { eyebrow, title, description };
}

function icon({ svg }: IconItem) {
  const match = foldingIcons.find((name) => svg === `icons/${name}.svg`);
  assert(match, `Unknown V2 SVG: ${svg}`);
  return match;
}

function updateComparison(value: unknown): unknown {
  if (typeof value === "string") return value.replace(/\bQS(?=[ -]*1\.5)/g, "QWS");
  if (Array.isArray(value)) return value.map(updateComparison);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, updateComparison(item)]));
  return value;
}

const [publicDir, reviewDir, snapshotFile, outputFile] = process.argv.slice(2);
assert(publicDir && reviewDir && snapshotFile && outputFile, "Pass public export, review export, CMS snapshot and output paths.");
const kit = read<Kit>(join(publicDir, "folding.json"));
const review = read<Kit>(join(reviewDir, "folding.json"));
assert.equal(kit.deliveryMode, "public");
assert.equal(review.deliveryMode, "review");
assert(!Object.values(kit.media).some(({ role }) => /workpiece|third-party/.test(role)), "Approved workpieces require an explicit approved-image release.");
const records = read<Snapshot[]>(snapshotFile);
const { common } = kit;

function photo(key: string) {
  const asset = kit.media[key];
  assert(asset?.url && /^https:\/\/www\.zyroncnc\.com\/api\/media\/[a-z0-9]+$/.test(asset.url), `Missing site media: ${key}`);
  return { image: new URL(asset.url).pathname, imageAlt: asset.alt };
}

const ready = records.map((row) => {
  assert(row.status === "PUBLISHED" && row.version === row.publishedVersion, `Unpublished edits for ${row.slug}`);
  const { publishedContent } = row;
  const document = structuredClone(publishedContent);

  if (row.slug === "series-bending-machines") {
    const node = document.nodes.find((item) => item.type === "CATEGORY_COMPARISON");
    assert(node);
    node.content = updateComparison(node.content) as typeof node.content;
    return { id: row.id, slug: row.slug, name: row.name, version: row.version, document };
  }

  const slug = row.slug.replace(/^product-/, "");
  assert(isFoldingMachine(slug));
  const matched = Object.entries(kit.pages).find(([, page]) => page.url === `/products/${slug}`);
  assert(matched);
  const [key, page] = matched;
  const series = foldingSeriesCodes[slug];
  assert.equal(page.seriesCode, series);
  const node = document.nodes.find((item) => item.type === "PRODUCT_DETAIL_PAGE");
  assert(node);
  const content = productDetailPageContentSchema.parse(node.content);
  assert.equal(content.slug, slug);
  const machine = photo(page.hero.image);
  const figure = { src: machine.image, alt: machine.imageAlt, caption: "" };
  const table = content.sections["technical-specifications"];
  const specifications = table.rows.map((row) => row.cells[table.columns[0].key]);
  const normalizeModel = (model: string) => model.replace(/\s/g, "").replace(/[X×]/g, "x");
  assert.deepEqual(specifications.map(normalizePneumaticModel).map(normalizeModel), page.specifications.referenceTable.slice(1).map((entry) => normalizeModel(entry[0])));
  const modelKey = table.columns[0].key;

  node.content = productDetailPageContentSchema.parse({
    ...content,
    sourceFingerprint: FOLDING_V2_FINGERPRINT,
    hero: {
      ...content.hero, ...machine, eyebrow: page.hero.eyebrow, title: page.h1, tagline: page.hero.headline,
      paragraphs: [page.hero.lead], highlights: page.hero.badges, imageCaption: "", imageScale: 1, imagePosition: "center",
      primaryCta: { label: "Request a Quote", href: "#request-a-quote" },
      secondaryCta: { label: "View Specifications", href: "#technical-specifications" },
    },
    seo: { ...content.seo, title: page.seo.title, description: page.seo.description, canonical: page.url,
      openGraphImage: photo(page.seo.image).image, openGraphImageAlt: photo(page.seo.image).imageAlt,
      targetKeyword: `${series} ${page.h1}`,
    },
    sections: {
      ...content.sections,
      overview: {
        ...heading("PRODUCT OVERVIEW", page.overview.title), paragraphs: page.overview.paragraphs, image: figure,
        highlights: page.overview.points.map((item) => ({ label: item.title, value: item.text, foldingIcon: icon(item) })),
      },
      "product-details": {
        ...heading("PRODUCT DETAILS", page.details.title, page.details.intro),
        ...(page.details.layout === "machine-list" ? { machineFigure: figure } : {}),
        items: page.details.items.map((item, i) => ({
          id: `detail-${i + 1}`, componentName: item.title, technicalDescription: item.text, caption: "",
          image: item.image ? photo(item.image).image : "", alt: item.image ? photo(item.image).imageAlt : "",
        })),
      },
      "core-advantages": {
        ...heading("CORE ADVANTAGES", page.advantages.title, page.advantages.intro),
        items: page.advantages.items.map((item, i) => ({ id: `advantage-${i + 1}`, title: item.title, description: item.text, image: "", imageAlt: "", foldingIcon: icon(item) })),
      },
      "material-versatility": {
        ...heading("FOLDED PARTS", page.parts.title, page.parts.intro), note: common.partsNote,
        items: page.parts.items.map((item, i) => {
          const reference = review.pages[key].parts.items[i];
          assert(!item.image && item.presentation === "text-only" && reference.image && reference.title === item.title && reference.text === item.text);
          return { id: reference.image, material: item.title, capability: item.text, limitations: common.partsNote, verified: false, image: "", imageAlt: review.media[reference.image].alt };
        }),
      },
      "technical-specifications": {
        ...heading("TECHNICAL SPECIFICATIONS", page.specifications.title, page.specifications.intro), note: common.specNote,
        columns: table.columns,
        rows: slug === "pneumatic-sheet-metal-folding-machine" ? table.rows.map((row) => ({
          ...row, cells: { ...row.cells, [modelKey]: normalizePneumaticModel(row.cells[modelKey]) },
        })) : table.rows,
      },
      "industry-applications": {
        ...heading("INDUSTRY APPLICATIONS", page.industries.title, page.industries.intro),
        items: page.industries.items.map((item, i) => ({ id: `industry-${i + 1}`, ...photo(item.image), title: item.title, description: item.text, productOrPart: item.title, href: "" })),
      },
      faq: { ...heading("FAQ", page.faqTitle), items: page.faq.map((item, i) => ({ id: `faq-${i + 1}`, ...item })) },
      "related-products": {
        ...heading("RELATED MACHINES", common.relatedTitle),
        items: page.related.map((item) => {
          const related = kit.pages[item.id];
          assert(records.some((record) => record.slug === `product-${related.url.split("/").at(-1)}` && record.status === "PUBLISHED"));
          return { id: item.id, ...photo(related.hero.image), title: `${related.seriesCode} ${related.h1}`, description: item.text, href: related.url, ctaLabel: "Learn More" };
        }),
      },
      "request-a-quote": {
        ...content.sections["request-a-quote"], ...heading("REQUEST A QUOTE", page.quote.title, page.quote.intro),
        formHeading: common.quoteLabel, formDescription: page.quote.notice,
        fields: { ...content.sections["request-a-quote"].fields, requirement: { ...content.sections["request-a-quote"].fields.requirement, placeholder: page.quote.placeholder } },
        services: common.quoteBenefits.map((item, i) => ({ id: `service-${i + 1}`, number: String(i + 1).padStart(2, "0"), title: item.title, description: item.text, foldingIcon: icon(item) })),
      },
    },
  });
  return { id: row.id, slug: row.slug, name: row.name, version: row.version, document };
});

assert.equal(ready.length, 5);
writeFileSync(outputFile, JSON.stringify(ready, null, 2), { flag: "wx", mode: 0o600 });
