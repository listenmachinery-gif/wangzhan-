import copy from "./ws-copy.json";
import { WS_NAME, WS_SLUG, wsModelNames } from "./ws-specs";
import type { ProductDetailPageContent } from "./schema";

export function wsPreview() {
  return process.env.VERCEL_ENV === "preview"
    || (!process.env.VERCEL_ENV && process.env.ZYRON_WS_PREVIEW === "1")
    || process.env.NODE_ENV === "development";
}

export function wsApplicationTab(title: string) {
  return copy.applications.find((item) => item.title === title)?.shortTitle;
}

const matchTitle = (left: string, right: string) =>
  left.trim().toLowerCase() === right.trim().toLowerCase();

type WsApplication = ProductDetailPageContent["sections"]["industry-applications"]["items"][number];

export function wsApplicationMedia(item: WsApplication) {
  if (item.approvedImage === "") return { ...item, image: "", photoCredit: undefined };
  const source = copy.applications.find(({ title }) => matchTitle(title, item.title));
  const image = item.image || source?.publishedImage || "";
  return { ...item, image, imageAlt: item.imageAlt || source?.alt || "",
    photoCredit: source?.publishedImage === image ? source.photoCredit : undefined };
}

export function materializeWs(content: ProductDetailPageContent): ProductDetailPageContent {
  const sections = content.sections;
  if (content.premiumShear) return normalizeWsCopy(content);
  const heading = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const parts = sections["material-versatility"];
  const gallery = sections["product-details"];
  const industries = sections["industry-applications"];
  const drawing = sections["optional-configurations"];
  const quote = sections["request-a-quote"];

  return normalizeWsCopy({
    ...content,
    premiumShear: true,
    hero: {
      ...content.hero, title: WS_NAME, eyebrow: "WS SERIES",
      tagline: "55° min. bending angle\nHandwheel and lever",
      paragraphs: ["Fold roof flashing, trim and replacement covers by hand. The WS uses a handwheel and lever, with no need for electricity or compressed air."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: {
      ...content.seo,
      title: "WS Manual Sheet Metal Folding Machine | ZYRON",
      description: "Compare four ZYRON WS manual sheet metal folders for 0.3–1.5 mm sheet and 1,300–2,500 mm folds. Check dimensions and request a quote for your profile.",
      canonical: `/products/${WS_SLUG}`, targetKeyword: WS_NAME,
      openGraphImage: content.hero.image, openGraphImageAlt: content.hero.imageAlt,
    },
    sections: {
      ...sections,
      "core-advantages": {
        ...sections["core-advantages"], ...heading("Machine engineering", "Core advantages"),
        items: copy.advantages.map((item, index) => ({
          ...(sections["core-advantages"].items.at(index) ?? { id: `ws-advantage-${index + 1}`, image: "", imageAlt: "" }),
          ...item,
        })),
      },
      "technical-specifications": {
        ...sections["technical-specifications"],
        ...heading("Technical specifications", "Find your model", "Measure the longest edge you need to fold in one pass. All four WS models list a sheet thickness range of 0.3–1.5 mm."),
        note: "For a channel or return, show the first flange height and the space between folds.",
      },
      "product-details": {
        ...gallery, ...heading("Machine engineering", "Inside the WS"),
        items: gallery.items.map((current) => {
          const detail = copy.engineering.find(({ cmsTitle }) => matchTitle(cmsTitle, current.componentName));
          if (!detail) return current;
          const [caption, componentName] = detail.title.split(" · ");
          return { ...current, caption, componentName, technicalDescription: detail.description,
            image: current.image || `/products/ws-components/${detail.file}`, alt: current.image && current.alt ? current.alt : detail.alt };
        }),
      },
      "material-versatility": {
        ...parts, ...heading("Formed parts", "Folded sheet metal parts", "Compare the fold lines, return flanges and corner reliefs in these profiles. A section drawing helps us check the sequence for your part."),
        note: "These workshop examples illustrate part geometry. Check tooling and clearance for your profile. Cutting, joining and assembly are separate operations.",
        links: [{ label: "Explore sheet metal folding", href: "/applications/processes/sheet-metal-folding" }],
        items: parts.items.map((current) => {
          const item = copy.parts.find(({ title }) => matchTitle(title, current.material));
          return item ? { ...current, capability: item.description, limitations: item.description, imageAlt: current.imageAlt || item.alt } : current;
        }),
      },
      "optional-configurations": {
        ...drawing, ...heading("Drawing review", "Check your drawing", "Select the details you want us to review. Your choices will appear in the inquiry alongside the model and sheet dimensions."),
        items: copy.drawing.map((item, index) => ({
          id: `ws-review-${index + 1}`, ...item, image: "", imageAlt: "", compatibleModels: [], availability: "optional",
        })),
      },
      "industry-applications": {
        ...industries, ...heading("Sheet metal applications", "Sheet metal applications"),
        items: industries.items.map((current) => {
          const item = copy.applications.find(({ title }) => matchTitle(title, current.title));
          return item ? { ...current, description: item.description, href: item.href ?? current.href,
            linkLabel: item.linkLabel ?? current.linkLabel, imageAlt: current.imageAlt || item.alt,
          } : current;
        }),
      },
      faq: {
        ...heading("Technical FAQ", "Before you order"),
        items: copy.faq.map(({ title, description }, index) => ({ id: `ws-faq-${index + 1}`, question: title, answer: description })),
      },
      "request-a-quote": {
        ...quote, ...heading("ZYRON · WS", "Request a quote", "Send a section drawing with the sheet grade, thickness, longest fold and finished angle. Include the flange dimensions and quantity per batch."),
        submitLabel: "Send inquiry",
        fields: {
          ...quote.fields,
          email: { ...quote.fields.email, label: "Work email" },
          requirement: {
            ...quote.fields.requirement, label: "What do you need to fold?",
            placeholder: "Sheet grade, thickness, longest fold, finished angle, flange dimensions and batch size",
          },
        },
      },
    },
  });
}

function normalizeWsCopy(content: ProductDetailPageContent): ProductDetailPageContent {
  const { seo, hero, sections } = content;
  const specs = sections["technical-specifications"];
  const faq = sections.faq;
  return {
    ...content,
    seo: { ...seo, title: wsModelNames(seo.title), description: wsModelNames(seo.description), targetKeyword: seo.targetKeyword && wsModelNames(seo.targetKeyword) },
    hero: { ...hero, title: wsModelNames(hero.title), tagline: wsModelNames(hero.tagline), paragraphs: hero.paragraphs.map(wsModelNames) },
    sections: {
      ...sections,
      "technical-specifications": {
        ...specs, description: wsModelNames(specs.description), note: wsModelNames(specs.note),
        rows: specs.rows.map((row) => row.cells.model ? { ...row, cells: { ...row.cells, model: wsModelNames(row.cells.model.trim()) } } : row),
      },
      faq: faq && { ...faq, items: faq.items.map((item) => ({ ...item, question: wsModelNames(item.question), answer: wsModelNames(item.answer) })) },
    },
  };
}
