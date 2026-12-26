import copy from "./we67k-copy.json";
import { formatNumber, modelKey } from "./qc11k";
import type { ProductDetailPageContent } from "./schema";

export const WE67K_SLUG = "electro-hydraulic-servo-cnc-press-brake";
export const WE67K_NAME = "Electro-Hydraulic Servo CNC Press Brake";
export const WE67K_TITLE = "WE67K Electro-Hydraulic Servo CNC Press Brake | ZYRON";
export const BENDING_SERIES = "/products/series/bending-machines";
export const bendingGuide = `${BENDING_SERIES}#machine-selector`;

const columns = [
  ["machine_model", "Machine Model"], ["nominal_pressure", "Nominal Force (kN)"], ["max_bending_width", "Max. Bending Width (mm)"],
  ["distance_between_uprights", "Distance Between Uprights (mm)"], ["throat_depth", "Throat Depth (mm)"], ["cylinder_stroke", "Cylinder Stroke (mm)"],
  ["die_setting_height", "Die Setting Height (mm)"], ["main_motor_power", "Main Motor Power (kW)"], ["oil_tank_volume", "Oil Tank Volume (L)"],
  ["approaching_speed", "Approaching Speed (mm/s)"], ["working_speed", "Working Speed (mm/s)"], ["returning_speed", "Returning Speed (mm/s)"],
  ["length", "Length (mm)"], ["width", "Width (mm)"], ["height", "Height (mm)"], ["weight", "Weight (kg)"],
] as const;
type ColumnKey = typeof columns[number][0];
export const we67kHeaders = columns.map(([, header]) => header);
export type WE67KModel = {
  we67k: true;
  key: string;
  name: string;
  force: number;
  bendingWidth: number;
  dimensions: [number, number, number] | null;
  values: Record<ColumnKey, string>;
};
export function isWE67KModel<T extends object>(model: T): model is T & WE67KModel {
  return "we67k" in model && model.we67k === true;
}

export function we67kModels(specs: ProductDetailPageContent["sections"]["technical-specifications"]): WE67KModel[] {
  const number = (value: string) => Number(value.replaceAll(",", ""));
  const result = new Map<string, WE67KModel>();
  for (const { cells } of specs.rows) {
    const values = Object.fromEntries(columns.map(([key]) => [key, cells[key]?.trim() ?? ""])) as WE67KModel["values"];
    const force = number(values.nominal_pressure), bendingWidth = number(values.max_bending_width);
    if (!values.machine_model || !Number.isFinite(force) || force <= 0 || !Number.isFinite(bendingWidth) || bendingWidth <= 0) continue;
    const [length, width, height] = [values.length, values.width, values.height].map(number);
    const dimensions: WE67KModel["dimensions"] = [length, width, height].every((n) => Number.isFinite(n) && n > 0) ? [length, width, height] : null;
    const key = modelKey(force, bendingWidth);
    if (!result.has(key)) result.set(key, { we67k: true, key, name: values.machine_model, force, bendingWidth, dimensions, values });
  }
  return [...result.values()];
}

export function findBrakeFit<T extends { force: number; bendingWidth: number }>(models: T[], force: number, bendLength: number) {
  if (!Number.isFinite(force) || !Number.isFinite(bendLength) || force <= 0 || bendLength <= 0) return null;
  return models.filter((row) => row.force >= force && row.bendingWidth >= bendLength)
    .sort((a, b) => a.force - b.force || a.bendingWidth - b.bendingWidth)[0] ?? null;
}

function display(value: string) {
  return value.replace(/\d[\d,]*(?:\.\d+)?/g, (token) => {
    const number = Number(token.replaceAll(",", ""));
    return Number.isFinite(number) ? number.toLocaleString("en-US", { maximumFractionDigits: 12 }) : token;
  }).replace(/(?<=\d)\s*-\s*(?=\d)/g, "–");
}

export function we67kValues(model: WE67KModel, formatted = true) {
  return columns.map(([key]) => formatted && key !== "machine_model" ? display(model.values[key]) : model.values[key]);
}

export function we67kCsv(models: WE67KModel[]) {
  return "\uFEFF" + [we67kHeaders, ...models.map((model) => we67kValues(model, false))]
    .map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\r\n");
}

export function we67kSummary(model: WE67KModel) {
  const value = (key: ColumnKey, unit: string) => model.values[key] ? `${display(model.values[key])} ${unit}` : "Confirm with ZYRON";
  return [
    ["Nominal force", value("nominal_pressure", "kN")], ["Max. bending width", value("max_bending_width", "mm")],
    ["Between uprights", value("distance_between_uprights", "mm")], ["Throat depth", value("throat_depth", "mm")],
    ["Cylinder stroke", value("cylinder_stroke", "mm")], ["Die setting height", value("die_setting_height", "mm")],
    ["Motor power", value("main_motor_power", "kW")], ["Working speed", value("working_speed", "mm/s")],
    ["L × W × H (mm)", model.dimensions?.map(formatNumber).join(" × ") ?? "Confirm with ZYRON"], ["Machine weight", value("weight", "kg")],
  ];
}

const industryPaths = [
  "electrical-equipment", "elevators-escalators", "automotive-ev", "hvac-ventilation", "commercial-kitchen-equipment", "construction-architecture",
];

export function materializeWE67K(content: ProductDetailPageContent): ProductDetailPageContent {
  const sections = content.sections;
  const head = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const photo = ({ src, alt }: { src: string; alt: string }) => ({ image: src, imageAlt: alt });
  const models = we67kModels(sections["technical-specifications"]);
  const forces = models.map(({ force }) => force);
  const widths = models.map(({ bendingWidth }) => bendingWidth);
  const options = copy.options.map((item) => {
    const existing = sections["optional-configurations"].items.find(({ image }) => image === item.src);
    return { id: item.key, ...photo(item), title: item.title, description: item.description, compatibleModels: existing?.compatibleModels ?? [], availability: existing?.availability ?? "optional" as const };
  });
  const previousOptions = sections["optional-configurations"].items
    .filter(({ id, image }) => !options.some((item) => item.id === id || item.image === image))
    .map((item) => ({ ...item, premiumHidden: true }));
  return {
    ...content, premiumShear: true,
    hero: { ...content.hero, ...photo(copy.hero[0]), title: WE67K_NAME, eyebrow: "WE67K SERIES",
      tagline: "Check force and tooling for your material, bend length and die opening.",
      paragraphs: ["Independent Y1/Y2 control keeps the ram aligned. The CNC backgauge positions the sheet for each bend in a panel or profile."],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: { ...content.seo, title: WE67K_TITLE, canonical: `/products/${WE67K_SLUG}`, targetKeyword: WE67K_NAME,
      description: models.length
        ? `Compare ${models.length} ZYRON WE67K CNC press brakes from ${formatNumber(Math.min(...forces))} to ${formatNumber(Math.max(...forces))} kN with bending widths from ${formatNumber(Math.min(...widths))} to ${formatNumber(Math.max(...widths))} mm. Review tooling, backgauges and options for your parts.`
        : "Explore ZYRON WE67K CNC press brakes. Review tooling, backgauges and options for your parts.",
      openGraphImage: copy.hero[0].src, openGraphImageAlt: copy.hero[0].alt,
    },
    sections: {
      ...sections,
      overview: { ...sections.overview, image: { ...sections.overview.image, src: copy.hero[1].src, alt: copy.hero[1].alt } },
      "technical-specifications": { ...sections["technical-specifications"], ...head("Technical specifications", "Find your model",
        "Choose a model by nominal force and bending width, or enter the force and bend length your part requires.") },
      "product-details": { ...sections["product-details"], ...head("Machine engineering", "Inside the WE67K"),
        items: copy.engineering.map((item) => {
          const [caption, componentName] = item.title.split(" · ");
          return { id: item.key, caption, componentName, technicalDescription: item.description, image: item.src, alt: item.alt };
        }),
      },
      "material-versatility": { ...head("Formed parts", "Which bends does your part need?",
        "An offset bracket needs room for the second bend. A deep channel needs a punch that clears the first flange. A section drawing lets us check the tooling and the order of bends together."),
        note: "Mark the grade, thickness, inside radius and shortest flange. Include the angle tolerance and the longest bend on the drawing.",
        links: [
          { label: "Choose press brake tooling", href: "/news/how-to-choose-hydraulic-press-brake-tooling" },
          { label: "Plan a bending sequence", href: "/news/hydraulic-press-brake-bending-sequence" },
        ],
        items: copy.materials.map((item) => ({ id: item.key, material: item.title, capability: item.description, limitations: item.description, verified: false, ...photo(item) })),
      },
      "optional-configurations": { ...head("Optional equipment", "Configure your press brake",
        "Select the equipment you want to include in your inquiry. We’ll check compatibility with your model, tooling and parts."), items: [...options, ...previousOptions] },
      "industry-applications": { ...head("Sheet metal applications", "Sheet metal applications"),
        items: copy.applications.map((item, i) => ({ id: item.key, title: item.title, description: item.description, productOrPart: item.title,
          href: `/applications/industries/${industryPaths[i]}`, linkLabel: "View industry", ...photo(item) })),
      },
      faq: { ...head("Technical FAQ", "Before you order"), items: copy.faq.map(({ title, description }, index) => ({ id: `faq-${index + 1}`, question: title, answer: description })) },
      "request-a-quote": { ...sections["request-a-quote"], ...head("ZYRON · WE67K", "Request a quote",
        "Send the sheet grade, thickness, longest bend and inside radius. Include the shortest flange and your batch size so we can review the machine, tooling and backgauge together."),
        submitLabel: "Send inquiry",
        fields: { ...sections["request-a-quote"].fields, email: { ...sections["request-a-quote"].fields.email, label: "Work email" },
          requirement: { ...sections["request-a-quote"].fields.requirement, label: "What do you need to bend?",
            placeholder: "Material, thickness, longest bend, radius, V-die opening, tolerance and batch size" },
        },
      },
    },
  };
}
