import copy from "./dws-copy.json";
import { DWS_NAME, DWS_SLUG } from "./dws-specs";
import type { ProductDetailPageContent } from "./schema";

export function dwsPreview() {
  return process.env.VERCEL_ENV === "preview"
    || (!process.env.VERCEL_ENV && process.env.ZYRON_DWS_PREVIEW === "1")
    || process.env.NODE_ENV === "development";
}

const mediaName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

export function materializeDws(content: ProductDetailPageContent): ProductDetailPageContent {
  const sections = content.sections;
  const heading = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const parts = sections["material-versatility"];
  const gallery = sections["product-details"];
  const industries = sections["industry-applications"];
  const drawing = sections["optional-configurations"];
  const quote = sections["request-a-quote"];

  return {
    ...content, premiumShear: true,
    hero: {
      ...content.hero, title: DWS_NAME, eyebrow: "DWS SERIES",
      tagline: "55° min. bending angle\nSeparate geared drives",
      paragraphs: ["Separate geared motors drive the clamp and folding beam. Set the travel stop once for a batch of panels, then check the first fold against your drawing."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: {
      ...content.seo, title: "DWS Electric Sheet Metal Folding Machine | ZYRON",
      description: "Compare four ZYRON DWS electric sheet metal folders for 1.5 mm sheet and folding widths from 1,300 to 2,500 mm. Check motor ratings, dimensions and weight.",
      canonical: `/products/${DWS_SLUG}`, targetKeyword: DWS_NAME,
      openGraphImage: content.hero.image, openGraphImageAlt: content.hero.imageAlt,
    },
    sections: {
      ...sections,
      "core-advantages": {
        ...sections["core-advantages"], ...heading("Machine engineering", "Core advantages"),
        items: copy.advantages.map((item, index) => ({
          ...(sections["core-advantages"].items.at(index) ?? { id: `dws-advantage-${index + 1}`, image: "", imageAlt: "" }),
          ...item,
        })),
      },
      "technical-specifications": {
        ...sections["technical-specifications"], ...heading("Technical specifications", "Find your model",
          "Choose the shortest bed that covers your longest fold. All four DWS models list a sheet thickness of 1.5 mm."),
        note: "Confirm the sheet grade and allow for springback on the first part.",
      },
      "product-details": {
        ...gallery, ...heading("Machine engineering", "Inside the DWS"),
        items: gallery.items.map((current) => {
          const details = copy.engineering.find(({ cmsTitle }) => mediaName(cmsTitle) === mediaName(current.componentName));
          if (!details) return current;
          const [caption, componentName] = details.title.split(" · ");
          return { ...current, caption, componentName, technicalDescription: details.description, alt: current.alt || details.alt };
        }),
      },
      "material-versatility": {
        ...heading("Formed parts", "Folded sheet metal parts",
          "For each part, mark the straight folds, finished angles and returns. Check that earlier folds will clear the tooling as the next edge turns."),
        note: "Send your drawing for a fit check. Slots, holes and cutouts require separate operations.",
        links: [{ label: "Explore access covers", href: "/applications/products/access-cover" }],
        items: copy.parts.map((item) => {
          const current = parts.items.find(({ material }) => mediaName(material) === mediaName(item.title));
          const image = current?.image || item.image;
          return {
            id: current?.id ?? item.key, material: item.title, capability: item.description, limitations: item.description,
            verified: current?.verified ?? false, image, imageAlt: current?.image && current.imageAlt ? current.imageAlt : item.alt,
            approvedImage: current?.approvedImage ?? image,
          };
        }),
      },
      "optional-configurations": {
        ...drawing, ...heading("Drawing review", "Check your drawing",
          "Select the details you want us to review. Your choices will appear in the inquiry alongside the model and sheet dimensions."),
        items: copy.drawing.map((item, index) => ({
          id: `dws-review-${index + 1}`, ...item, image: "", imageAlt: "", compatibleModels: [], availability: "optional",
        })),
      },
      "industry-applications": {
        ...industries, ...heading("Sheet metal applications", "Sheet metal applications"),
        items: industries.items.map((current) => {
          const application = copy.applications.find(({ title }) => mediaName(title) === mediaName(current.title));
          const binding = { ...current, approvedImage: current.approvedImage ?? current.image };
          return application ? { ...binding, description: application.description, href: application.href, linkLabel: application.linkLabel,
            imageAlt: current.imageAlt || application.alt } : binding;
        }),
      },
      faq: {
        ...heading("Technical FAQ", "Before you order"),
        items: copy.faq.map((item, index) => ({ id: `dws-faq-${index + 1}`, question: item.title, answer: item.description })),
      },
      "request-a-quote": {
        ...quote, ...heading("ZYRON · DWS", "Request a quote", "Send a section drawing with the sheet grade, thickness, longest fold and target angle. Include your batch size and power supply so we can check the drive and tooling requirements."),
        submitLabel: "Send inquiry",
        fields: {
          ...quote.fields,
          email: { ...quote.fields.email, label: "Work email" },
          requirement: {
            ...quote.fields.requirement, label: "What do you need to fold?",
            placeholder: "Material grade, thickness, fold length, angle, flange heights, batch size and power supply",
          },
        },
      },
    },
  };
}
