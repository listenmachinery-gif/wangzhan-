import copy from "./q11g-small-copy.json";
import { energyShearModels, type EnergyShearModel } from "./q11g-energy";
import type { ProductDetailPageContent } from "./schema";
import { SMALL_ELECTRIC_PRODUCT_DATA_SLUG, productPublicPath } from "@/lib/products/public-product-url";

export const SMALL_SHEAR_NAME = "Small Electric Shearing Machine";
export const SMALL_SHEAR_TITLE = "Small Electric Shearing Machine | Q11G Series | ZYRON";
export const SMALL_SHEAR_PATH = productPublicPath(SMALL_ELECTRIC_PRODUCT_DATA_SLUG);
export const smallBackgaugeKeys = ["handwheel-backgauge", "backgauge-servo"] as const;

const smallFieldLabels: Record<string, string> = {
  model: "model",
  max_shearing_thickness: "maxshearingthickness",
  max_shearing_width: "maxshearingwidth",
  shearing_angle: "shearingangle",
  shearing_frequency: "shearingfrequency",
  backgauge_travel: "backgaugetravel",
  motor_power: "motorpower",
  overall_dimensions: "overalldimensions",
};

export function smallShearModels(specs: ProductDetailPageContent["sections"]["technical-specifications"]) {
  const columnKeys = Object.entries(smallFieldLabels).map(([key, label]) => [
    key,
    specs.columns.find((column) => column.key === key || column.label.toLowerCase().replace(/\(.*/, "").replace(/[^a-z]/g, "") === label)?.key ?? key,
  ]);
  const rows = specs.rows.map((row) => ({ ...row, cells: Object.fromEntries(columnKeys.map(([key, source]) => [key, row.cells[source]])) }));
  return energyShearModels({ ...specs, rows }).sort((a, b) => a.length - b.length);
}

export function findSmallShearFit(models: EnergyShearModel[], thickness: number, width: number) {
  if (!Number.isFinite(thickness) || !Number.isFinite(width) || thickness <= 0 || width <= 0) return null;
  return models.reduce<EnergyShearModel | null>((best, model) =>
    model.thickness >= thickness && model.length >= width && (!best || model.length < best.length)
      ? model : best, null);
}

export function smallComparisonPair(models: EnergyShearModel[], selected: EnergyShearModel): [string, string] | null {
  const byWidth = [...models].sort((a, b) => a.length - b.length);
  const index = byWidth.findIndex(({ key }) => key === selected.key);
  if (index < 0 || byWidth.length < 2) return null;
  return index === byWidth.length - 1 ? [byWidth[index - 1].key, selected.key] : [selected.key, byWidth[index + 1].key];
}

export function materializeSmallShear(content: ProductDetailPageContent): ProductDetailPageContent {
  const sections = content.sections;
  const models = smallShearModels(sections["technical-specifications"]);
  const widths = models.map(({ length }) => length);
  const widthRange = widths.length ? ` Check cutting widths from ${Math.min(...widths).toLocaleString("en-US")} to ${Math.max(...widths).toLocaleString("en-US")} mm, thickness limits and machine dimensions.` : "";
  const head = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const photo = ({ src, alt }: { src: string; alt: string }) => ({ image: src, imageAlt: alt });
  const story = (item: typeof copy.options[number]) => ({ id: item.key, ...photo(item), title: item.title, description: item.description });
  const options = copy.options.map((item) => {
    const existing = sections["optional-configurations"].items.find(({ image }) => image === item.src);
    return { ...story(item), compatibleModels: existing?.compatibleModels ?? [], availability: existing?.availability ?? "optional" as const };
  });
  const previousOptions = sections["optional-configurations"].items.filter(({ id, image }) => !options.some((item) => item.id === id || item.image === image))
    .map((item) => ({ ...item, premiumHidden: true }));

  return {
    ...content, premiumShear: true,
    hero: { ...content.hero, ...photo(copy.hero[0]), title: SMALL_SHEAR_NAME, eyebrow: "Q11G SERIES",
      tagline: "Capacity depends on sheet grade and tensile strength. Check both before ordering.",
      paragraphs: [models.length === 8
        ? "A compact, motor-driven shear for thin sheet metal. Choose from eight cutting widths for short runs, repair parts and custom panels."
        : "A compact, motor-driven shear for thin sheet metal, short runs, repair parts and custom panels."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: { ...content.seo, title: SMALL_SHEAR_TITLE, canonical: SMALL_SHEAR_PATH, targetKeyword: SMALL_SHEAR_NAME,
      description: `Compare ${models.length ? `${models.length} ` : ""}ZYRON Q11G small electric shears for light sheet metal.${widthRange}`,
      openGraphImage: copy.hero[0].src, openGraphImageAlt: copy.hero[0].alt,
    },
    sections: {
      ...sections,
      overview: { ...sections.overview, image: { src: copy.hero[1].src, alt: copy.hero[1].alt, caption: sections.overview.image.caption } },
      "technical-specifications": { ...sections["technical-specifications"], ...head("Technical specifications", "Find your model", "Select a rated size or enter your sheet thickness and longest cut below.") },
      "product-details": { ...sections["product-details"], ...head("Machine engineering", "Inside the compact shear"),
        items: copy.engineering.map((item) => {
          const [caption, componentName] = item.title.split(" · ");
          return { id: item.key, caption, componentName, technicalDescription: item.description, image: item.src, alt: item.alt };
        }),
      },
      "material-versatility": { ...head("Material capacity", "Which sheet will you cut?",
        "For a sign panel, specify the aluminum alloy and temper. For a painted cover, give the steel grade and coating thickness. These details help us check the machine size and the cut edge."),
        note: "If the part has a visible face, mark it on your drawing and tell us which surface marks are acceptable.",
        items: copy.materials.map((item) => ({ id: item.key, material: item.title, capability: item.description, limitations: item.description, verified: false, ...photo(item) })),
      },
      "optional-configurations": { ...head("Optional equipment", "Configure your shear",
        "Choose the features you want us to check for your model. Select both backgauge types to compare separate manual and servo quotations."), items: [...options, ...previousOptions] },
      "industry-applications": { ...head("Sheet metal applications", "Sheet metal applications"),
        items: copy.applications.map((item) => ({ ...story(item), href: "", productOrPart: item.title })),
      },
      faq: { ...head("Technical FAQ", "Before you order"), items: copy.faq.map(({ title, description }, index) => ({ id: `faq-${index + 1}`, question: title, answer: description })) },
      "request-a-quote": { ...sections["request-a-quote"], ...head("ZYRON · Q11G", "Request a quote",
        "Send your sheet grade, thickness, longest cut and quantity per batch. Include the available floor space if the machine needs to fit an existing workshop."),
        submitLabel: "Send inquiry",
        fields: { ...sections["request-a-quote"].fields, email: { ...sections["request-a-quote"].fields.email, label: "Work email" },
          requirement: { ...sections["request-a-quote"].fields.requirement, label: "What do you need to cut?",
            placeholder: "Sheet grade, thickness, cut width, blank depth, batch size and power supply" },
        },
      },
    },
  };
}
