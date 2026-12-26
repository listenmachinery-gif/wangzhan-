import copy from "./q11-foot-copy.json";
import { formatNumber, modelKey, modelName, type Qc11kModel } from "./qc11k";
import type { ProductDetailPageContent } from "./schema";

export const FOOT_SHEAR_SLUG = "foot-shear";
export const FOOT_SHEAR_NAME = "Foot Operated Shearing Machine";
export const FOOT_SHEAR_TITLE = "Foot Operated Shearing Machine | Q11 Foot Shear | ZYRON";
export const footHeaders = ["Model ID", "Listed thickness (mm)", "Cutting width (mm)", "Cutting angle", "Machine length (mm)", "Machine width (mm)", "Machine height (mm)"];
export type FootShearModel = Omit<Qc11kModel, "power" | "stroke" | "dimensions"> & {
  foot: true;
  modelId: string;
  dimensions: [number, number, number];
};
export type WorkshopSpace = { length: number; depth: number };

export function isFootModel(model: object): model is FootShearModel {
  return "foot" in model && model.foot === true;
}

function numeric(raw?: string) {
  const value = Number(raw?.replaceAll(",", ""));
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function footShearModels(specs: ProductDetailPageContent["sections"]["technical-specifications"]): FootShearModel[] {
  const find = (...names: string[]) => specs.columns.find(({ label, key }) =>
    names.includes(label.toLowerCase().split("(")[0].replace(/[^a-z]/g, "")) || names.includes(key.replaceAll("_", "")))?.key ?? "";
  const keys = {
    model: find("model", "modelid"),
    thickness: find("shearingthickness", "maxshearingthickness", "listedthickness"),
    width: find("shearingwidth", "maxshearingwidth", "cuttingwidth"),
    angle: find("shearingangle", "cuttingangle"),
    dimensions: find("overalldimensions", "overalldimensionslxwxh"),
  };
  const result = new Map<string, FootShearModel>();
  for (const { cells } of specs.rows) {
    const thickness = numeric(cells[keys.thickness]);
    const width = numeric(cells[keys.width]);
    const angle = cells[keys.angle]?.trim().replace(/\s*deg\s*/gi, "°").replace(/\s*min\s*/gi, "′").replaceAll("'", "′");
    const dimensions = cells[keys.dimensions]?.split(/\s*[x×]\s*/i).map(numeric);
    const modelId = cells[keys.model]?.replace(/\s*[x×]\s*/gi, " × ");
    if (!thickness || !width || !angle || !modelId || dimensions?.length !== 3) continue;
    const [l, w, h] = dimensions;
    if (!l || !w || !h || l < width) continue;
    const key = modelKey(thickness, width);
    if (!result.has(key)) result.set(key, { foot: true, modelId, key, thickness, length: width, angle, dimensions: [l, w, h] });
  }
  return [...result.values()].sort((a, b) => a.length - b.length);
}

export function footValues(model: FootShearModel, formatted = true, includeFamily = false) {
  const num = (n: number) => formatted ? formatNumber(n) : String(n);
  return [includeFamily ? model.modelId : modelName(model), Number.isInteger(model.thickness) ? model.thickness.toFixed(1) : String(model.thickness),
    num(model.length), model.angle, ...model.dimensions.map(num)];
}

export function footCsv(models: FootShearModel[]) {
  return "\uFEFF" + [footHeaders, ...models.map((model) => footValues(model, false, true))]
    .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
}

export function materializeFootShear(content: ProductDetailPageContent): ProductDetailPageContent {
  const sections = content.sections;
  const head = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const photo = ({ src, alt }: { src: string; alt: string }) => ({ image: src, imageAlt: alt });
  const models = footShearModels(sections["technical-specifications"]);
  const widths = models.map(({ length }) => formatNumber(length));
  const widthCopy = new Intl.ListFormat("en-US", { style: "long", type: "conjunction" }).format(widths);
  return {
    ...content, premiumShear: true,
    hero: { ...content.hero, ...photo(copy.hero[0]), title: FOOT_SHEAR_NAME, eyebrow: "Q11 SERIES",
      tagline: "Confirm the cutting capacity for your sheet grade and tensile strength.",
      paragraphs: ["Straight cuts in light sheet metal, powered by the operator’s foot. Choose from three widths for repair work, custom panels and small batches."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: { ...content.seo, title: FOOT_SHEAR_TITLE, canonical: "/products/foot-shear", targetKeyword: FOOT_SHEAR_NAME,
      description: `Compare ZYRON Q11 foot shears${widthCopy ? ` in ${widthCopy} mm cutting widths` : ""}. Check sheet thickness, machine dimensions and workshop space before requesting a quote.`,
      openGraphImage: copy.hero[0].src, openGraphImageAlt: copy.hero[0].alt,
    },
    sections: {
      ...sections,
      overview: { ...sections.overview, image: { src: copy.hero[1].src, alt: copy.hero[1].alt, caption: sections.overview.image.caption } },
      "technical-specifications": { ...sections["technical-specifications"], ...head("Technical specifications", "Find your model", "Choose a cutting width or enter the sheet thickness and longest cut on your drawing.") },
      "product-details": { ...sections["product-details"], ...head("Machine engineering", "Inside the foot shear"),
        items: copy.engineering.map((item) => {
          const [caption, componentName] = item.title.split(" · ");
          return { id: item.key, caption, componentName, technicalDescription: item.description, image: item.src, alt: item.alt };
        }),
      },
      "material-versatility": { ...head("Material capacity", "What can a foot shear cut?",
        "Start with the grade and thickness of your sheet. A galvanized duct panel and a painted cover may look equally thin, yet the strength of the base steel can change the cutting load."),
        note: "The listed 1.0 mm rating depends on the material. Send the grade, tensile strength and longest cut for a capacity check.",
        items: copy.materials.map((item) => ({ id: item.key, material: item.title, capability: item.description, limitations: item.description, verified: false, ...photo(item) })),
      },
      "workshop-fit": { ...head("Workshop fit", "Plan your workshop space",
        "Compare the outside dimensions of each shear with your available space. Leave extra room for the operator, sheet loading, collection and maintenance."),
        calculatorTitle: "Check your available space",
        note: "The remaining length and depth are totals across both sides. The calculation excludes operating clearances. Confirm the full layout before installation.",
      },
      "industry-applications": { ...head("Sheet metal applications", "Sheet metal applications"),
        items: copy.applications.map((item) => ({ id: item.key, title: item.title, description: item.description, href: "", productOrPart: item.title, ...photo(item) })),
      },
      faq: { ...head("Technical FAQ", "Before you order"), items: copy.faq.map(({ title, description }, index) => ({ id: `faq-${index + 1}`, question: title, answer: description })) },
      "request-a-quote": { ...sections["request-a-quote"], ...head("ZYRON · Q11", "Request a quote",
        "Tell us the sheet grade, thickness, longest cut and blank depth. Add your batch quantity and destination so we can check the model and prepare a quotation."),
        submitLabel: "Send inquiry",
        fields: { ...sections["request-a-quote"].fields, email: { ...sections["request-a-quote"].fields.email, label: "Work email" },
          requirement: { ...sections["request-a-quote"].fields.requirement, label: "What do you need to cut?",
            placeholder: "Material grade, thickness, longest cut, blank depth and batch quantity" },
        },
      },
    },
  };
}
