import type { ApplicationPublicView } from "@/lib/applications/public-view";

type JsonLd = Record<string, unknown>;
const SITE_URL = "https://www.zyroncnc.com";

function absolute(path: string) {
  return new URL(path, SITE_URL).toString();
}

export function buildApplicationStructuredData(view: ApplicationPublicView): JsonLd[] {
  const schemas: JsonLd[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: view.breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absolute(item.href),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: view.document.seo.title,
      description: view.document.seo.description,
      url: absolute(view.pathname),
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: absolute(view.document.seo.openGraphMediaId ? `/api/media/${view.document.seo.openGraphMediaId}` : view.document.hero.src),
        caption: view.document.hero.alt,
      },
      datePublished: view.publishedAt.toISOString(),
      dateModified: view.updatedAt.toISOString(),
    },
  ];
  if (view.faqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: view.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }
  return schemas;
}

export function serializeApplicationStructuredData(schema: JsonLd) {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}
