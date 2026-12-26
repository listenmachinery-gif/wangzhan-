import copy from "./wc67y-copy.json";
import type { ProductDetailPageContent } from "./schema";
import { WC67Y_NAME, WC67Y_SLUG } from "./worktable-brake-specs";

const WC67Y_TITLE = "WC67Y NC Hydraulic Press Brake with E21 Control | ZYRON";
const WC67Y_DESCRIPTION = "Compare 37 ZYRON WC67Y NC hydraulic press brakes with E21 control. Check bending force, table length, tooling and motorized backgauge options for your parts.";

export function materializeWC67Y(content: ProductDetailPageContent): ProductDetailPageContent {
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
    hero: { ...content.hero, ...photo(copy.hero[0]), title: WC67Y_NAME, eyebrow: "WC67Y SERIES",
      tagline: "Check the tool length, part clearance and force needed for your bend.",
      paragraphs: ["Set the backgauge and bend depth on the E21. Save both bends of a U-channel in one program for the next batch."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: { ...content.seo, title: WC67Y_TITLE, canonical: `/products/${WC67Y_SLUG}`, targetKeyword: WC67Y_NAME,
      description: WC67Y_DESCRIPTION,
      openGraphImage: copy.hero[0].src, openGraphImageAlt: copy.hero[0].alt,
    },
    sections: {
      ...sections,
      overview: { ...sections.overview, image: { ...sections.overview.image, src: copy.hero[1].src, alt: copy.hero[1].alt } },
      "technical-specifications": { ...sections["technical-specifications"], ...head("Technical specifications", "Find your model",
        "Choose a force and table length, or enter the calculated force and longest single bend on your drawing."),
        note: "Store the X backgauge position and Y depth stop for each bend in the program." },
      "core-advantages": {
        ...sections["core-advantages"], ...head("Machine engineering", "Core advantages"),
        items: copy.advantages.map((item, index) => ({
          ...(sections["core-advantages"].items.at(index) ?? {
            id: `wc67y-advantage-${index + 1}`, image: "", imageAlt: "",
          }),
          ...item,
        })),
      },
      "product-details": { ...sections["product-details"], ...head("Machine engineering", "Inside the WC67Y"),
        items: copy.engineering.map((item) => {
          const [caption, componentName] = item.title.split(" · ");
          return { id: item.key, caption, componentName, technicalDescription: item.description, image: item.src, alt: item.alt };
        }),
      },
      "material-versatility": { ...head("Formed parts", "From channels to chassis",
        "A U-channel needs clearance for its first leg. A chassis needs a bend sequence that leaves room for the final wall. A section view helps us check both before we specify the tools."),
        note: "For mild steel, galvanized sheet or aluminum, include the grade, thickness, shortest flange, inside radius and angle tolerance.",
        links: [
          { label: "Choose press brake tooling", href: "/news/how-to-choose-hydraulic-press-brake-tooling" },
          { label: "Plan a bending sequence", href: "/news/hydraulic-press-brake-bending-sequence" },
        ],
        items: copy.materials.map((item) => ({ id: item.key, material: item.title, capability: item.description, limitations: item.description, verified: false, ...photo(item) })),
      },
      "optional-configurations": { ...head("Optional equipment", "Configure your press brake",
        "The machine shown uses an E21 and a motorized X-axis backgauge. Select any upgrades you want us to check against your drawing."), items: [...options, ...previousOptions] },
      "industry-applications": { ...head("Sheet metal applications", "Sheet metal applications"),
        items: copy.applications.map((item) => ({ id: item.key, title: item.title, description: item.description, productOrPart: item.title,
          href: item.href, linkLabel: item.linkLabel, ...photo(item) })),
      },
      faq: { ...head("Technical FAQ", "Before you order"), items: copy.faq.map(({ title, description }, index) => ({ id: `faq-${index + 1}`, question: title, answer: description })) },
      "request-a-quote": { ...sections["request-a-quote"], ...head("ZYRON · WC67Y", "Request a quote",
        "Send a drawing with the sheet grade, thickness, longest bend, shortest flange and inside radius. Include your batch size so we can quote the WC67Y and tooling for your part."),
        submitLabel: "Send inquiry",
        fields: { ...sections["request-a-quote"].fields, email: { ...sections["request-a-quote"].fields.email, label: "Work email" },
          requirement: { ...sections["request-a-quote"].fields.requirement, label: "What do you need to bend?",
            placeholder: "Material, thickness, longest bend, radius, V-die opening, tolerance and batch size" },
        },
      },
    },
  };
}
