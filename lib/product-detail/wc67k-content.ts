import copy from "./wc67k-copy.json";
import type { ProductDetailPageContent } from "./schema";
import { WC67K_NAME, WC67K_SLUG } from "./worktable-brake-specs";

const WC67K_TITLE = "WC67K Torsion Bar CNC Press Brake with TP10S | ZYRON";
const WC67K_DESCRIPTION = "Compare 37 ZYRON WC67K torsion bar CNC press brakes with standard TP10S control. Check nominal force, table length, tooling and backgauge options for your parts.";

export function materializeWC67K(content: ProductDetailPageContent): ProductDetailPageContent {
  const sections = content.sections;
  const head = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const photo = ({ src, alt }: { src: string; alt: string }) => ({ image: src, imageAlt: alt });
  const options = copy.options.map((item) => {
    const existing = sections["optional-configurations"].items.find(({ image }) => image === item.src);
    return { id: item.key, ...photo(item), title: item.title, description: item.description, compatibleModels: existing?.compatibleModels ?? [], availability: existing?.availability ?? "optional" as const };
  });
  const previousOptions = sections["optional-configurations"].items
    .filter(({ id, image }) => !options.some((item) => item.id === id || item.image === image))
    .map((item) => ({ ...item, premiumHidden: true }));
  return {
    ...content, premiumShear: true,
    hero: { ...content.hero, ...photo(copy.hero[0]), title: WC67K_NAME, eyebrow: "WC67K SERIES",
      tagline: "Check the tool length, part clearance and force needed for your bend.",
      paragraphs: ["A torsion bar keeps both ends of the ram moving together. The standard TP10S touchscreen stores bend angles and backgauge positions for repeat orders."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: { ...content.seo, title: WC67K_TITLE, canonical: `/products/${WC67K_SLUG}`, targetKeyword: WC67K_NAME,
      description: WC67K_DESCRIPTION,
      openGraphImage: copy.hero[0].src, openGraphImageAlt: copy.hero[0].alt,
    },
    sections: {
      ...sections,
      overview: { ...sections.overview, image: { ...sections.overview.image, src: copy.hero[1].src, alt: copy.hero[1].alt } },
      "technical-specifications": { ...sections["technical-specifications"], ...head("Technical specifications", "Find your model",
        "Choose a force and table length, or enter the calculated force and longest bend for your part."),
        note: "Save the bend angle and gauge position for each step. Recall the program for your next batch." },
      "product-details": { ...sections["product-details"], ...head("Machine engineering", "Inside the WC67K"),
        items: copy.engineering.map((item) => {
          const [caption, componentName] = item.title.split(" · ");
          return { id: item.key, caption, componentName, technicalDescription: item.description, image: item.src, alt: item.alt };
        }),
      },
      "material-versatility": { ...head("Formed parts", "From panels to long channels",
        "A cabinet panel needs room for the last return flange. A U-channel needs space for the first leg to clear the punch. Show both the finished section and the bend order on your drawing."),
        note: "Include the sheet grade, thickness, inside radius, shortest flange and angle tolerance. Mark the edge used for gauging at each step.",
        links: [
          { label: "Choose press brake tooling", href: "/news/how-to-choose-hydraulic-press-brake-tooling" },
          { label: "Plan a bending sequence", href: "/news/hydraulic-press-brake-bending-sequence" },
        ],
        items: copy.materials.map((item) => ({ id: item.key, material: item.title, capability: item.description, limitations: item.description, verified: false, ...photo(item) })),
      },
      "optional-configurations": { ...head("Optional equipment", "Configure your press brake",
        "The TP10S touchscreen comes standard. Select the upgrades you want us to check against your machine and part drawing."), items: [...options, ...previousOptions] },
      "industry-applications": { ...head("Sheet metal applications", "Sheet metal applications"),
        items: copy.applications.map((item) => ({ id: item.key, title: item.title, description: item.description, productOrPart: item.title,
          href: item.href, linkLabel: item.linkLabel, ...photo(item) })),
      },
      faq: { ...head("Technical FAQ", "Before you order"), items: copy.faq.map(({ title, description }, index) => ({ id: `faq-${index + 1}`, question: title, answer: description })) },
      "request-a-quote": { ...sections["request-a-quote"], ...head("ZYRON · WC67K", "Request a quote",
        "Send the drawing, sheet grade, thickness and longest bend. Include the shortest flange and batch size so we can check the WC67K model, tooling and backgauge for your job."),
        submitLabel: "Send inquiry",
        fields: { ...sections["request-a-quote"].fields, email: { ...sections["request-a-quote"].fields.email, label: "Work email" },
          requirement: { ...sections["request-a-quote"].fields.requirement, label: "What do you need to bend?",
            placeholder: "Material, thickness, longest bend, radius, V-die opening, tolerance and batch size" },
        },
      },
    },
  };
}
