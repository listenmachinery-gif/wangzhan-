import copy from "./hws-copy.json";
import { HWS_NAME, HWS_SLUG } from "./hws-specs";
import type { ProductDetailPageContent } from "./schema";

export function hwsLocalPreview() {
  return !process.env.VERCEL_ENV && process.env.ZYRON_HWS_PREVIEW === "1";
}

export function hwsProfileImage(item: { id: string; image: string; approvedImage?: string }) {
  if (hwsLocalPreview()) return item.image || copy.profiles.find(({ key }) => key === item.id)?.previewSrc || "";
  return item.approvedImage === item.image ? item.image : "";
}

export function hwsApplicationImage(item: { image: string; approvedImage?: string }) {
  return hwsLocalPreview() || item.approvedImage === item.image ? item.image : "";
}

export function materializeHws(content: ProductDetailPageContent): ProductDetailPageContent {
  const sections = content.sections;
  const heading = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const picture = ({ src, alt }: { src: string; alt: string }) => ({ image: src, imageAlt: alt });
  return {
    ...content, premiumShear: true,
    hero: {
      ...content.hero, ...picture(copy.hero[0]), title: HWS_NAME, eyebrow: "HWS SERIES",
      tagline: "2 mm at 2,500 mm\n4 mm at 1,600 mm",
      paragraphs: ["Hold the panel flat on the bed while the hydraulic beam folds the edge. Match your longest fold and sheet thickness to one of seven HWS models."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: {
      ...content.seo, title: "HWS Hydraulic Sheet Metal Folding Machine | ZYRON",
      description: "Compare HWS hydraulic sheet metal folding machines for long flanges and heavier panels. Check thickness and working width together for each of seven models.",
      canonical: `/products/${HWS_SLUG}`, targetKeyword: HWS_NAME,
      openGraphImage: copy.hero[0].src, openGraphImageAlt: copy.hero[0].alt,
    },
    sections: {
      ...sections,
      overview: { ...sections.overview, image: { ...sections.overview.image, src: copy.hero[1].src, alt: copy.hero[1].alt } },
      "core-advantages": {
        ...sections["core-advantages"], ...heading("Machine engineering", "Core advantages"),
        items: copy.advantages.map((item, index) => ({
          ...(sections["core-advantages"].items.at(index) ?? { id: `hws-advantage-${index + 1}`, image: "", imageAlt: "" }),
          ...item,
        })),
      },
      "technical-specifications": {
        ...sections["technical-specifications"], ...heading("Technical specifications", "Find your model",
          "Start with the thickness of your sheet and the length of the longest edge you need to fold in one pass."),
        note: "Confirm the grade, inside radius and flange clearance with your drawing.",
      },
      "product-details": {
        ...sections["product-details"], ...heading("Machine engineering", "Inside the HWS"),
        items: copy.engineering.map(({ key, title, description, src, alt }) => {
          const [caption, componentName] = title.split(" · ");
          return { id: key, caption, componentName, technicalDescription: description, image: src, alt };
        }),
      },
      "material-versatility": {
        ...heading("Formed parts", "Folded roofing profiles",
          "The section drawing tells us where the sheet must clear the tooling. Mark the long fold, the flange heights and any return lips."),
        note: "Send the section with your sheet grade and thickness so we can check the folding sequence.",
        links: [{ label: "Explore flashing and trim", href: "/applications/products/flashing-trim" }],
        items: copy.profiles.map((item) => ({
          id: item.key, material: item.title, capability: item.description, limitations: item.description,
          verified: false, image: item.src, imageAlt: item.alt,
        })),
      },
      "optional-configurations": {
        ...heading("Drawing review", "Check your drawing",
          "Select the details you want us to review. Your choices will appear in the inquiry alongside the model and sheet dimensions."),
        items: copy.drawing.map((item, index) => ({
          id: `hws-review-${index + 1}`, ...item, image: "", imageAlt: "", compatibleModels: [], availability: "optional",
        })),
      },
      "industry-applications": {
        ...heading("Sheet metal applications", "Sheet metal applications"),
        items: copy.applications.map((item) => ({
          id: item.key, title: item.title, description: item.description, productOrPart: item.title,
          href: item.href, linkLabel: item.linkLabel, ...picture(item),
        })),
      },
      faq: {
        ...heading("Technical FAQ", "Before you order"),
        items: copy.faq.map((item, index) => ({ id: `hws-faq-${index + 1}`, question: item.title, answer: item.description })),
      },
      "request-a-quote": {
        ...sections["request-a-quote"],
        ...heading("ZYRON · HWS", "Request a quote", "Send the sheet grade, thickness and longest fold with your section drawing. Include return lips, flange heights and batch size so we can check the model and tooling together."),
        submitLabel: "Send inquiry",
        fields: {
          ...sections["request-a-quote"].fields,
          email: { ...sections["request-a-quote"].fields.email, label: "Work email" },
          requirement: {
            ...sections["request-a-quote"].fields.requirement, label: "What do you need to fold?",
            placeholder: "Material grade, thickness, full fold length, flange heights, returns, radius and batch size",
          },
        },
      },
    },
  };
}
