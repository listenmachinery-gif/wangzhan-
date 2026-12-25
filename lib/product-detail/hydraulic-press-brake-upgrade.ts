import {
  hydraulicPressBrakeCopy,
  isHydraulicPressBrake,
  type HydraulicPressBrakeSlug,
} from "@/lib/product-detail/hydraulic-press-brake-copy";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "@/lib/product-detail/schema";
import { productPublicPath } from "@/lib/products/public-product-url";

const WE67K = "electro-hydraulic-servo-cnc-press-brake";
const WC67K = "torsion-bar-cnc-press-brake";
const WC67Y = "nc-hydraulic-press-brake";

export const hydraulicPressBrakeSlugs = [WE67K, WC67K, WC67Y] as const;
export const bendingSeriesPath = "/products/series/bending-machines";
export const bendingEstimateNote = "For air bending estimates only. Confirm machine and tooling capacity before production.";
const materialNote = "Bending capacity depends on material strength, sheet thickness, bend length, the forming method and the V-die opening. Confirm machine and tooling capacity for your part.";

type Picture = { image: string; imageAlt: string };
const picture = (image: string, imageAlt: string): Picture => ({ image, imageAlt });
const diagram = (key: string, alt: string) => picture(`/products/bending/engineering/${key}.svg`, alt);

function pictures(content: ProductDetailPageContent, slug: HydraulicPressBrakeSlug) {
  const sections = content.sections;
  const choose = (found: Picture, fallback: Picture) =>
    found.image && !found.image.includes("/shearing/") ? found : fallback;
  const details = (name: string, alt: string, fallback: Picture) => {
    const item = sections["product-details"].items.find((entry) => entry.componentName === name);
    return item ? choose(picture(item.image, alt), fallback) : fallback;
  };
  const option = (pattern: RegExp, alt: string, fallback: Picture) => {
    const item = sections["optional-configurations"].items.find((entry) => pattern.test(entry.title));
    return item ? choose(picture(item.image, alt), fallback) : fallback;
  };
  const workpiece = (name: string, alt: string, fallback: Picture) => {
    const item = sections["material-versatility"].items.find((entry) => entry.material === name);
    return item ? choose(picture(item.image, alt), fallback) : fallback;
  };
  const channel = diagram("channel-sequence", "Two bends forming a channel with unequal flanges");
  const flange = diagram("flange-length", "Flange length from the bend line to the sheet edge");
  const depth = diagram("bend-depth", "Punch depth above a V-die in an air-bending cross-section");
  const capacity = diagram("v-opening", "Sheet thickness and V-die opening in cross-section");
  const quotation = diagram("quote-scope", "Machine and tooling scope checklist");
  if (slug === WE67K) {
    const ram = diagram("ram-y1-y2", "Independent Y1 and Y2 ram position at both ends of the beam");
    const gauge = details("CNC Multi-Axis Backgauge System", "WE67K CNC backgauge assembly", flange);
    return {
      overview: [ram, details("Linear Scale Feedback System", "Linear scale beside the WE67K hydraulic cylinder", ram), gauge],
      advantages: [
        ram, diagram("crowning", "Diagram of crowning compensation under a long bend"),
        option(/Six-axis CNC backgauge/i, "Optional multi-axis backgauge assembly", gauge),
        workpiece("Offset Bending", "Sheet metal part with several formed offset flanges", channel),
        diagram("ram-travel", "Approach, forming and return phases of ram travel"),
        details("Quick-Release Tool Clamping System", "Segmented upper punch clamps on the WE67K", depth),
      ],
      quote: [diagram("long-panel", "Bend length measured along a supported panel"), gauge, quotation],
    };
  }
  if (slug === WC67K) {
    const link = diagram("torsion-link", "Conceptual torsion bar connection between the two ends of the ram");
    const tp10s = option(/TP10S/i, "Standard TP10S touchscreen controller on the WC67K", link);
    const standardDisplay = sections.overview.highlights.find((item) => item.label === "Standard TP10S Control");
    const controller = standardDisplay?.image ? picture(standardDisplay.image, standardDisplay.imageAlt ?? tp10s.imageAlt) : tp10s;
    const x = details("Precision Backgauge System", "WC67K backgauge assembly and stop positioning", flange);
    return {
      overview: [link, controller, channel],
      advantages: [
        link, controller, x,
        workpiece("Multi-Sided Panel Bending", "Formed sheet metal panel with several bends", channel),
        workpiece("Long Channel Bending", "Repeat batch of formed steel channels", channel),
        workpiece("Multi-Angle Bending", "Formed panels and channel profiles", channel),
      ],
      quote: [capacity, option(/X\s*\+\s*R Axis/i, "Optional X and R backgauge assembly for the WC67K", x), quotation],
    };
  }
  return {
    overview: [
      details("E21 NC Control System", "E21 controller display and keypad", depth),
      details("Motorized Backgauge System", "WC67Y motorized backgauge with adjustable stops", flange),
      depth,
    ],
    advantages: [
      flange, diagram("bend-angle", "Bend angle formed between the punch and V-die"), channel,
      workpiece("Formed Metal Brackets", "Multiple formed sheet metal brackets", channel),
      option(/Custom Punches/i, "Optional press brake punch profiles and V-dies", capacity),
      option(/Manual Crowning/i, "Optional manual crowning handwheel and position indicator", diagram("crowning", "Crowning compensation concept")),
    ],
    quote: [capacity, option(/Quick-Release/i, "Optional WC67Y quick-release punch clamps", depth), quotation],
  };
}

const related = {
  [WE67K]: { targets: [WC67K, WC67Y], introduction: "Compare mechanical synchronization and direct NC positioning for simpler or recurring jobs." },
  [WC67K]: { targets: [WE67K, WC67Y], introduction: "Compare independent ram control with direct backgauge and depth settings." },
  [WC67Y]: { targets: [WC67K, WE67K], introduction: "Compare touchscreen angle programming and independent ram control for your next bending job." },
} as const;

const relatedCopy = {
  [WE67K]: "Compare independent Y1/Y2 control and linear scale feedback for long panels.",
  [WC67K]: "Program bend angles and multi-step sequences with standard TP10S control.",
  [WC67Y]: "Set gauge position and bend depth on the E21 for repeat brackets and channels.",
};

const specificApplicationLabels: Readonly<Record<string, string>> = {
  "Metal Roofing & Trim": "Explore flashing and trim fabrication",
  "Steel Doors & Frames": "Explore steel door frame fabrication",
  "Metal Signs & Wayfinding": "Explore lightbox cabinet fabrication",
};

const quoteCopy: Readonly<Record<string, string>> = {
  "machine-selection": "Match the press brake to your part and bend length.",
  "capacity-review": "Check material, thickness, bend length and die opening.",
  "configuration-support": "Review tooling and positioning options for your parts.",
  "detailed-quotation": "Confirm the machine, tooling and delivery scope.",
};

export function upgradeHydraulicPressBrake(
  content: ProductDetailPageContent,
  catalogue: ReadonlyMap<string, ProductDetailPageContent>,
  verifiedLinks: ReadonlySet<string>,
) {
  const { slug, sections } = content;
  if (!isHydraulicPressBrake(slug)) return content;
  const copy = hydraulicPressBrakeCopy[slug];
  const images = pictures(content, slug);
  const scope = picture(content.hero.image, `${copy.model} ${copy.name}`);
  const mediaByService = new Map(["machine-selection", "capacity-review", "configuration-support", "detailed-quotation"].map((id, index) => [id, [scope, ...images.quote][index]]));
  const specs = sections["technical-specifications"];
  const options = sections["optional-configurations"];
  const detailsCopy: Readonly<Record<string, string>> = copy.details;
  const industryLinks: Readonly<Record<string, string>> = copy.industries;
  const standardControl = slug === WC67K ? "TP10S touchscreen control is standard. Confirm the availability of each optional upgrade for the selected model." :
    slug === WE67K ? "Crowning availability depends on the selected model and configuration. Confirm controller, backgauge and tooling compatibility when requesting a quotation." :
      "E21 control and the motorized X-axis backgauge are the configuration shown. Confirm the availability of each optional upgrade for the selected model.";
  const readLinks = [
    { label: "Choose press brake tooling", href: "/news/how-to-choose-hydraulic-press-brake-tooling" },
    { label: "Plan a bending sequence", href: "/news/hydraulic-press-brake-bending-sequence" },
  ].filter((link) => verifiedLinks.has(link.href));
  const links = verifiedLinks.has(bendingSeriesPath) ? [{ label: "Estimate air bending force", href: `${bendingSeriesPath}#machine-selector` }] : [];
  const relatedItems = related[slug].targets.flatMap((target) => {
    const product = catalogue.get(target);
    return product ? [{
      id: hydraulicPressBrakeCopy[target].model, title: `${hydraulicPressBrakeCopy[target].model} ${hydraulicPressBrakeCopy[target].name}`,
      image: product.hero.image, imageAlt: product.hero.imageAlt, href: productPublicPath(target),
      description: relatedCopy[target], ctaLabel: "Learn More",
    }] : [];
  });

  return productDetailPageContentSchema.parse({
    ...content,
    hero: { ...content.hero, title: copy.name, tagline: copy.tagline, paragraphs: [copy.heroCopy], highlights: copy.highlights },
    seo: { ...content.seo, title: copy.title, description: copy.description, targetKeyword: `${copy.model} ${copy.name}`, canonical: productPublicPath(slug), openGraphImage: content.hero.image, openGraphImageAlt: scope.imageAlt },
    sections: {
      ...sections,
      overview: {
        ...sections.overview,
        title: copy.overviewTitle,
        highlights: copy.overview.map(([label, value], index) => ({ label, value, ...images.overview[index] })),
      },
      "product-details": {
        ...sections["product-details"], links: readLinks,
        items: sections["product-details"].items.map((item) => ({ ...item, technicalDescription: detailsCopy[item.componentName] ?? item.technicalDescription })),
      },
      "core-advantages": {
        ...sections["core-advantages"], title: copy.advantagesTitle,
        ...(slug === WE67K ? { description: "Independent Y1/Y2 control keeps both ends of the ram aligned. Crowning availability depends on the selected model and configuration." } : {}),
        items: copy.advantages.map(([title, description], index) => ({ id: sections["core-advantages"].items[index]?.id ?? `advantage-${index + 1}`, title, description, ...images.advantages[index] })),
      },
      "material-versatility": { ...sections["material-versatility"], title: copy.workpieceTitle, description: copy.workpieceCopy, note: materialNote },
      "technical-specifications": {
        ...specs, title: copy.specTitle, links,
        columns: specs.columns.map((column) => /nominal_(?:pressure|force)/.test(column.key) ? { ...column, label: "Nominal Force", unit: "kN" } : column),
      },
      "optional-configurations": {
        ...options, title: copy.optionsTitle, description: standardControl,
        items: options.items.filter((item) => !item.image.includes("/shearing/") && !(slug === WC67K && /TP10S/i.test(item.title))).map((item) =>
          slug === WC67K && item.title === "Crowning System"
            ? { ...item, imageAlt: "Optional press brake crowning mechanism", description: "Compensates for bed deflection. Confirm the available actuation method for the model." }
            : item),
      },
      "industry-applications": {
        ...sections["industry-applications"],
        items: sections["industry-applications"].items.map((item) => {
          const href = industryLinks[item.title] ?? "";
          return { ...item, href: verifiedLinks.has(href) ? href : "", linkLabel: specificApplicationLabels[item.title] ?? "" };
        }),
      },
      faq: { eyebrow: "PRODUCT FAQ", title: "Frequently Asked Questions", description: copy.faqIntro, items: copy.faq.map(([question, answer], index) => ({ id: `faq-${index + 1}`, question, answer })) },
      ...(relatedItems.length ? { "related-products": { eyebrow: "RELATED MACHINES", title: "Compare Hydraulic Press Brakes", description: related[slug].introduction, items: relatedItems } } : {}),
      "request-a-quote": {
        ...sections["request-a-quote"],
        title: copy.quoteTitle, description: copy.quoteCopy, formDescription: `Your inquiry is for the ${copy.name}.`,
        services: sections["request-a-quote"].services.map((item) => ({ ...item, ...mediaByService.get(item.id), description: quoteCopy[item.id] ?? item.description })),
        fields: { ...sections["request-a-quote"].fields, requirement: { ...sections["request-a-quote"].fields.requirement, placeholder: copy.quotePlaceholder } },
      },
    },
  });
}
