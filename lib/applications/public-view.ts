import type { Metadata } from "next";

import type { ApplicationContentDocument } from "@/lib/applications/content-schema";
import type { PublishedApplicationPage } from "@/lib/applications/public-repository";

export type ApplicationPublicStep = {
  id: string;
  stageOrder: number;
  alternativeOption: number;
  processCode: string;
  name: string;
  description: string;
};

export type ApplicationPublicMembership = {
  id: string;
  industry: { id: string; nameEn: string; slug: string };
  sourceNameEn: string;
  material: string | null;
  steps: ApplicationPublicStep[];
};

export type ApplicationPublicEquipment = {
  id: string;
  name: string;
  processCode: string;
  catalogHref: string | null;
  catalogProductName: string | null;
  catalogModelName: string | null;
};

export type ApplicationPublicContext = {
  memberships: ApplicationPublicMembership[];
  verifiedEquipment: ApplicationPublicEquipment[];
};

export type ApplicationBreadcrumb = { name: string; href: string };

export type ApplicationPublicView = PublishedApplicationPage & {
  sections: ApplicationContentDocument["sections"];
  faqs: ApplicationContentDocument["faqs"];
  memberships: ApplicationPublicMembership[];
  verifiedEquipment: ApplicationPublicEquipment[];
  breadcrumbs: ApplicationBreadcrumb[];
};

function breadcrumbsFor(page: PublishedApplicationPage): ApplicationBreadcrumb[] {
  const root: ApplicationBreadcrumb[] = [
    { name: "Home", href: "/" },
    { name: "Applications", href: "/applications" },
  ];
  const current = { name: page.document.title, href: page.pathname };
  switch (page.document.template) {
    case "APPLICATIONS_HUB":
      return [root[0], current];
    case "INDUSTRY_DIRECTORY":
      return [...root, { name: "Industries", href: "/applications/industries" }];
    case "INDUSTRY_DETAIL":
      return [...root, { name: "Industries", href: "/applications/industries" }, current];
    case "PROCESS_DIRECTORY":
      return [...root, { name: "Manufacturing Processes", href: "/applications/processes" }];
    case "PROCESS_DETAIL":
      return [...root, { name: "Manufacturing Processes", href: "/applications/processes" }, current];
    case "PRODUCT_APPLICATION":
    case "SOLUTION_DETAIL":
      return [...root, current];
  }
}

export function buildApplicationPublicView(
  page: PublishedApplicationPage,
  context: ApplicationPublicContext = { memberships: [], verifiedEquipment: [] },
): ApplicationPublicView {
  return {
    ...page,
    sections: page.document.sections.filter((section) => section.visible).sort((a, b) => a.order - b.order),
    faqs: page.document.faqs.filter((faq) => faq.enabled).sort((a, b) => a.order - b.order),
    memberships: context.memberships.map((membership) => ({
      ...membership,
      steps: [...membership.steps].sort((a, b) => a.stageOrder - b.stageOrder || a.alternativeOption - b.alternativeOption || a.id.localeCompare(b.id)),
    })),
    verifiedEquipment: context.verifiedEquipment.filter((candidate) => Boolean(candidate.catalogHref && candidate.catalogProductName)),
    breadcrumbs: breadcrumbsFor(page),
  };
}

export function buildApplicationSeoMetadata(page: PublishedApplicationPage): Metadata {
  const { seo, hero } = page.document;
  const image = seo.openGraphMediaId ? `/api/media/${seo.openGraphMediaId}` : hero.src;
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
    robots: { index: seo.robotsIndex, follow: seo.robotsIndex },
    openGraph: {
      title: seo.openGraphTitle,
      description: seo.openGraphDescription,
      url: seo.canonical,
      type: "website",
      images: [{ url: image, alt: hero.alt }],
    },
  };
}
