import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getPage: vi.fn(),
  getContext: vi.fn(),
  sitemap: vi.fn(),
  categories: vi.fn(),
  noindex: vi.fn(),
  shipping: vi.fn(),
  notFound: vi.fn(() => { throw new Error("404"); }),
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("@/lib/applications/public-repository", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/applications/public-repository")>(),
  getPublishedApplicationPageByPath: mocks.getPage,
  getApplicationPublicContext: mocks.getContext,
  listApplicationSitemapRecords: mocks.sitemap,
}));
vi.mock("@/lib/repositories/category-repository", () => ({ listPublishedCategories: mocks.categories }));
vi.mock("@/lib/repositories/seo-repository", () => ({ listNoindexSeoPaths: mocks.noindex }));
vi.mock("@/lib/repositories/shipping-highlight-repository", () => ({ listPublishedShippingHighlights: mocks.shipping }));
vi.mock("@/lib/news/repository", () => ({ listNewsSitemapRecords: async () => [] }));

import ApplicationsPage, { generateMetadata as applicationsMetadata } from "@/app/(site)/applications/page";
import IndustriesPage from "@/app/(site)/applications/industries/page";
import IndustryPage, { generateMetadata as industryMetadata } from "@/app/(site)/applications/industries/[slug]/page";
import ProductApplicationPage, { generateMetadata as productMetadata } from "@/app/(site)/applications/products/[slug]/page";
import ProcessesPage from "@/app/(site)/applications/processes/page";
import ProcessPage from "@/app/(site)/applications/processes/[slug]/page";
import SolutionPage from "@/app/(site)/solutions/[slug]/page";
import sitemap from "@/app/sitemap";
import { DEFAULT_NAVIGATION } from "@/lib/navigation/default-navigation";
import { migrateApplicationsNavigationSnapshot } from "@/scripts/migrate-applications-navigation";

const document = {
  schemaVersion: 1 as const,
  template: "APPLICATIONS_HUB" as const,
  locale: "en",
  eyebrow: "APPLICATIONS & SOLUTIONS",
  title: "Sheet Metal Manufacturing Applications & Solutions",
  subtitle: "Engineered for What You Build.",
  intro: "Explore finished products, manufacturing processes and verified equipment relationships across industrial production applications.",
  hero: { mediaAssetId: null, src: "/products/application-fallback.jpg", mobileSrc: null, alt: "Sheet metal manufacturing applications", caption: "", focalPoint: { x: 50, y: 50 }, fit: "cover" as const },
  sections: [{ id: "intro", type: "INTRO" as const, eyebrow: "", title: "Applications", description: "Industrial applications", visible: true, order: 0, layoutVariant: "STANDARD" as const, theme: "LIGHT" as const, items: [] }],
  faqs: [{ id: "faq", question: "How is a manufacturing route selected?", answer: "Review the part, material, geometry and production requirements with an engineer.", enabled: true, order: 0 }],
  cta: { title: "Discuss your application", description: "Share the finished part and production requirements with the engineering team.", primary: { label: "Talk to an Engineer", href: "/contact" }, secondary: null },
  seo: { title: "Sheet Metal Manufacturing Applications & Solutions", description: "Explore finished products, manufacturing processes and verified equipment relationships across industrial production applications.", canonical: "/applications", openGraphTitle: "Sheet Metal Manufacturing Applications & Solutions", openGraphDescription: "Explore finished products, manufacturing processes and verified equipment relationships across industrial production applications.", openGraphMediaId: null, robotsIndex: true, primaryKeyword: "sheet metal manufacturing applications" },
  provenance: { sourceVersion: "1", sourceIndustryIds: [], sourceMembershipIds: [], processCodes: [], engineeringReviewRequired: true },
};

function page(pathname = "/applications") {
  return { id: "page", key: "hub:hub:en", entityType: "HUB" as const, entityId: "hub", locale: "en", pathname, publishedAt: new Date("2026-12-06"), updatedAt: new Date("2026-12-06"), document: { ...document, seo: { ...document.seo, canonical: pathname } } };
}

describe("applications public routes and navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getPage.mockImplementation(async (pathname: string) => page(pathname));
    mocks.getContext.mockResolvedValue({ memberships: [], verifiedEquipment: [] });
    mocks.sitemap.mockResolvedValue([{ pathname: "/applications", updatedAt: new Date("2026-12-06") }, { pathname: "/applications/industries/electrical-equipment", updatedAt: new Date("2026-12-06") }]);
    mocks.categories.mockResolvedValue([]);
    mocks.noindex.mockResolvedValue(new Set());
    mocks.shipping.mockResolvedValue({ items: [], nextCursor: null });
  });

  it("covers the hub, directories, details, product applications, processes and solution paths", async () => {
    await ApplicationsPage();
    await IndustriesPage();
    await IndustryPage({ params: Promise.resolve({ slug: "electrical-equipment" }) });
    await ProductApplicationPage({ params: Promise.resolve({ slug: "electrical-cabinet" }) });
    await ProcessesPage();
    await ProcessPage({ params: Promise.resolve({ slug: "press-brake-bending" }) });
    await SolutionPage({ params: Promise.resolve({ slug: "electrical-cabinet-manufacturing-line" }) });
    expect(mocks.getPage.mock.calls.map(([pathname]) => pathname)).toEqual(expect.arrayContaining([
      "/applications",
      "/applications/industries",
      "/applications/industries/electrical-equipment",
      "/applications/products/electrical-cabinet",
      "/applications/processes",
      "/applications/processes/press-brake-bending",
      "/solutions/electrical-cabinet-manufacturing-line",
    ]));
  });

  it("uses unique application canonicals instead of catalogue product URLs", async () => {
    expect((await applicationsMetadata()).alternates).toEqual({ canonical: "/applications" });
    expect((await industryMetadata({ params: Promise.resolve({ slug: "electrical-equipment" }) })).alternates).toEqual({ canonical: "/applications/industries/electrical-equipment" });
    const metadata = await productMetadata({ params: Promise.resolve({ slug: "electrical-cabinet" }) });
    expect(metadata.alternates).toEqual({ canonical: "/applications/products/electrical-cabinet" });
    expect(metadata.alternates).not.toEqual({ canonical: "/products/electrical-cabinet" });
  });

  it("adds every published indexable application path to the sitemap", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toContain("https://www.zyroncnc.com/applications");
    expect(urls).toContain("https://www.zyroncnc.com/applications/industries/electrical-equipment");
  });

  it("lists only the new public URL for the existing small electric product record", async () => {
    mocks.categories.mockResolvedValue([{
      slug: "shearing-machines",
      publishedAt: new Date("2026-12-11"),
      products: [{
        slug: "compact-electric-shearing-machine",
        publishedAt: new Date("2026-12-11"),
      }],
    }]);

    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toContain("https://www.zyroncnc.com/products/small-electric-shearing-machine");
    expect(urls).not.toContain("https://www.zyroncnc.com/products/compact-electric-shearing-machine");
  });

  it("replaces SHOWCASE with one first-level Applications link and no dropdown, idempotently", () => {
    const migrated = migrateApplicationsNavigationSnapshot(structuredClone(DEFAULT_NAVIGATION));
    const applicationNodes = migrated.primary.filter((node) => node.href === "/applications" || node.id === "applications");
    expect(applicationNodes).toEqual([{ id: "applications", kind: "LINK", label: "APPLICATIONS", href: "/applications", visible: true }]);
    expect(JSON.stringify(migrated.primary)).not.toMatch(/showcase/i);
    expect(migrateApplicationsNavigationSnapshot(structuredClone(migrated))).toEqual(migrated);
  });

  it("ships the Applications link in fallback navigation", () => {
    expect(DEFAULT_NAVIGATION.primary).toContainEqual({ id: "applications", kind: "LINK", label: "APPLICATIONS", href: "/applications", visible: true });
    expect(DEFAULT_NAVIGATION.primary.some((node) => node.id === "showcase" || node.label === "SHOWCASE")).toBe(false);
  });
});
