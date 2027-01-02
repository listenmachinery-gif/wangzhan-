import copy from "./qc11k-copy.json";
import { qc11kFaq, qc11kModels, QC11K_SLUG } from "./qc11k";
import type { ProductDetailPageContent } from "./schema";

// Older published documents and editable drafts use the same defaults. Once
// saved, the editor's document owns the copy, media, card order and UI text.
export function initializeQc11kEditorial(page: ProductDetailPageContent): ProductDetailPageContent {
  if (page.slug !== QC11K_SLUG || page.qc11kUi) return page;
  const s = page.sections;
  const specs = s["technical-specifications"];
  const models = qc11kModels(specs);
  const { headings, intro, inquiry } = copy;
  const quote = s["request-a-quote"];
  const fields = { ...quote.fields };
  for (const key of Object.keys(inquiry.fields) as (keyof typeof fields)[]) {
    fields[key] = { ...fields[key], ...inquiry.fields[key] };
  }

  // Keep the model-dependent FAQ accurate for drafts with a different matrix.
  const faq = models.length === 37 ? copy.faq : qc11kFaq(models);
  const story = (items: typeof copy.engineering, id: string) => items.find(item => item.key === id);
  return {
    ...page,
    qc11kUi: { ...copy.ui },
    seo: {
      ...page.seo, title: copy.seo.title,
      description: copy.seo.description.replace("{count}", String(models.length)),
      openGraphImageAlt: page.seo.openGraphImage === page.hero.image ? copy.hero[0].alt : page.seo.openGraphImageAlt,
    },
    hero: {
      ...page.hero, eyebrow: intro.eyebrow, title: intro.title, tagline: intro.tagline,
      paragraphs: [intro.description], imageAlt: copy.hero[0].alt,
      primaryCta: { ...page.hero.primaryCta, label: intro.primary },
      secondaryCta: { ...page.hero.secondaryCta, label: intro.secondary },
    },
    sections: {
      ...s,
      overview: { ...s.overview, image: { ...s.overview.image, alt: copy.hero[1].alt } },
      "technical-specifications": { ...specs, ...headings.specs },
      "product-details": {
        ...s["product-details"], ...headings.engineering,
        items: s["product-details"].items.map(item => {
          const part = story(copy.engineering, item.id);
          if (!part) return item;
          const [caption, componentName] = part.title.split(" · ");
          return { ...item, caption, componentName, alt: part.alt, technicalDescription: part.description };
        }),
      },
      "material-versatility": {
        ...s["material-versatility"], ...headings.materials,
        items: s["material-versatility"].items.map(item => {
          const material = story(copy.materials, item.id);
          return material ? { ...item, material: material.title, capability: material.description,
            limitations: material.description, imageAlt: material.alt } : item;
        }),
      },
      "optional-configurations": {
        ...s["optional-configurations"], ...headings.options,
        items: s["optional-configurations"].items.map(item => {
          const option = story(copy.options, item.id);
          return option ? { ...item, title: option.title, description: option.description, imageAlt: option.alt } : item;
        }),
      },
      "industry-applications": {
        ...s["industry-applications"], ...headings.applications,
        items: copy.applications.map(photo => ({
          href: "", ...s["industry-applications"].items.find(item => item.id === photo.key),
          id: photo.key, title: photo.title, productOrPart: photo.title, description: photo.description,
          image: photo.src, imageAlt: photo.alt,
        })),
      },
      faq: {
        description: "", ...s.faq, ...headings.faq,
        items: faq.map((item, i) => ({
          id: s.faq?.items[i]?.id ?? "faq-" + (i + 1), question: item.title, answer: item.description,
        })),
      },
      "request-a-quote": { ...quote, ...inquiry, fields },
    },
  };
}
