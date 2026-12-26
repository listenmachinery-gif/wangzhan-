import copy from "./qws-copy.json";
import { QWS_NAME, QWS_SLUG } from "./qws-specs";
import type { ProductDetailPageContent } from "./schema";

export function qwsPreview() {
  return process.env.VERCEL_ENV === "preview"
    || (!process.env.VERCEL_ENV && process.env.ZYRON_QWS_PREVIEW === "1")
    || process.env.NODE_ENV === "development";
}

export function qwsApplicationTab(title: string) {
  return copy.applications.find((item) => item.title === title)?.shortTitle;
}

const matchTitle = (left: string, right: string) =>
  left.trim().toLowerCase() === right.trim().toLowerCase();

export function materializeQws(content: ProductDetailPageContent): ProductDetailPageContent {
  const sections = content.sections;
  const heading = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const parts = sections["material-versatility"];
  const gallery = sections["product-details"];
  const industries = sections["industry-applications"];
  const drawing = sections["optional-configurations"];
  const quote = sections["request-a-quote"];

  return {
    ...content,
    premiumShear: true,
    hero: {
      ...content.hero, title: QWS_NAME, eyebrow: "QWS SERIES",
      tagline: "60° min. bending angle\nPneumatic foot controls",
      paragraphs: ["Use compressed air and foot controls to clamp and fold thin sheet. Choose a working width for duct panels, enclosure covers and trim."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: {
      ...content.seo,
      title: "QWS Pneumatic Sheet Metal Folding Machine | ZYRON",
      description: "Compare five ZYRON QWS pneumatic sheet metal folders for 0.3–1.5 mm sheet and 1,000–2,500 mm folds. Check machine dimensions and plan your air supply.",
      canonical: `/products/${QWS_SLUG}`, targetKeyword: QWS_NAME,
      openGraphImage: content.hero.image, openGraphImageAlt: content.hero.imageAlt,
    },
    sections: {
      ...sections,
      "core-advantages": {
        ...sections["core-advantages"], ...heading("Machine engineering", "Core advantages"),
        items: copy.advantages.map((item, index) => ({
          ...(sections["core-advantages"].items.at(index) ?? { id: `qws-advantage-${index + 1}`, image: "", imageAlt: "" }),
          ...item,
        })),
      },
      "technical-specifications": {
        ...sections["technical-specifications"],
        ...heading("Technical specifications", "Find your model", "Measure the longest edge you need to fold in one pass. All five QWS models list a sheet thickness range of 0.3–1.5 mm."),
        note: "Share the pressure and airflow available at the machine, plus your planned cycles per minute.",
      },
      "product-details": {
        ...gallery, ...heading("Machine engineering", "Inside the QWS"),
        items: gallery.items.map((current) => {
          const detail = copy.engineering.find(({ cmsTitle }) => matchTitle(cmsTitle, current.componentName));
          if (!detail) return current;
          const [caption, componentName] = detail.title.split(" · ");
          return { ...current, caption, componentName, technicalDescription: detail.description,
            image: current.image || `/products/qws-components/${detail.file}`, alt: current.image && current.alt ? current.alt : detail.alt };
        }),
      },
      "material-versatility": {
        ...parts, ...heading("Formed parts", "Folded sheet metal parts", "Check the straight folds on each part. Mark the flange heights, bend lines and any openings close to the tooling on your drawing."),
        note: "Holes, ribs, seams and duct end flanges need separate operations. Send a section drawing for a clearance check.",
        links: [{ label: "Explore sheet metal brackets", href: "/applications/products/sheet-metal-brackets" }],
        items: parts.items.map((current) => {
          const item = copy.parts.find(({ title }) => matchTitle(title, current.material));
          return item ? { ...current, capability: item.description, limitations: item.description, imageAlt: current.imageAlt || item.alt } : current;
        }),
      },
      "optional-configurations": {
        ...drawing, ...heading("Drawing review", "Check your drawing", "Select the details you want us to review. Your choices will appear in the inquiry alongside the model and sheet dimensions."),
        items: copy.drawing.map((item, index) => ({
          id: `qws-review-${index + 1}`, ...item, image: "", imageAlt: "", compatibleModels: [], availability: "optional",
        })),
      },
      "industry-applications": {
        ...industries, ...heading("Sheet metal applications", "Sheet metal applications"),
        items: industries.items.map((current) => {
          const item = copy.applications.find(({ title }) => matchTitle(title, current.title));
          return item ? { ...current, description: item.description, href: item.href ?? current.href,
            linkLabel: item.linkLabel ?? current.linkLabel, imageAlt: current.imageAlt || item.alt,
            approvedImage: current.approvedImage ?? (current.image === item.publishedImage ? current.image : undefined),
          } : current;
        }),
      },
      faq: {
        ...heading("Technical FAQ", "Before you order"),
        items: copy.faq.map(({ title, description }, index) => ({ id: `qws-faq-${index + 1}`, question: title, answer: description })),
      },
      "request-a-quote": {
        ...quote, ...heading("ZYRON · QWS", "Request a quote", "Send your part drawing, sheet grade, thickness, longest fold and target angle. Include the planned cycle rate and the air pressure and flow available at the machine."),
        submitLabel: "Send inquiry",
        fields: {
          ...quote.fields,
          email: { ...quote.fields.email, label: "Work email" },
          requirement: {
            ...quote.fields.requirement, label: "What do you need to fold?",
            placeholder: "Material grade, thickness, fold length, angle, flanges, batch size, air pressure and flow",
          },
        },
      },
    },
  };
}
