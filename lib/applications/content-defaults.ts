import type { ApplicationsDataset } from "@/lib/applications/dataset-schema";
import { buildApplicationsImportPlan } from "@/lib/applications/import-plan";
import {
  parseApplicationContentDocument,
  type ApplicationContentDocument,
  type ApplicationContentDraft,
  type ApplicationContentSection,
  type ApplicationEntityTypeValue,
} from "@/lib/applications/content-schema";
import { APPLICATIONS_HERO_VISUAL, getIndustryVisual, type IndustryVisual } from "@/lib/applications/industry-visuals";

const PROCESS_VISUALS: Record<string, string> = {
  S: "/_optimized/products/series-heroes/shearing-machine-series.webp",
  L: "/_optimized/products/series-heroes/fiber-laser-cutting-machine-series.webp",
  P: "/_optimized/products/catalog/mechanical-punch-press.webp",
  B: "/_optimized/products/series-heroes/bending-machine-series.webp",
  F: "/_optimized/products/catalog/electric-sheet-metal-folding-machine.webp",
  R: "/_optimized/products/series-heroes/plate-rolling-machine-series.webp",
  H: "/_optimized/products/series-heroes/press-machine-series.webp",
  D: "/_optimized/products/series-heroes/rectangular-duct-production-machine-series.webp",
  C: "/_optimized/products/series-heroes/round-duct-production-machine-series.webp",
  W: "/_optimized/products/production-solutions/automated-plate-rolling-welding.webp",
  X: "/products/foot-shear-content/material-stainless-steel.webp",
  RF: "/_optimized/products/production-solutions/automated-shearing-line.webp",
  ST: "/_optimized/products/production-solutions/automated-stamping.webp",
  VG: "/_optimized/products/electro-hydraulic-servo-cnc-press-brake-applications/precision-sheet-metal-fabrication.webp",
};

type SectionItem = ApplicationContentSection["items"][number];

function slugify(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function item(input: Pick<SectionItem, "id" | "title"> & Partial<SectionItem>): SectionItem {
  return {
    description: "",
    imageSrc: null,
    imageAlt: "",
    href: null,
    label: "",
    metadata: {},
    ...input,
  };
}

function section(input: Pick<ApplicationContentSection, "id" | "type" | "title"> & Partial<ApplicationContentSection>): ApplicationContentSection {
  return {
    eyebrow: "",
    description: "",
    visible: true,
    order: 0,
    layoutVariant: "STANDARD",
    theme: "LIGHT",
    items: [],
    ...input,
  };
}

function document(input: {
  template: ApplicationContentDocument["template"];
  pathname: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  intro: string;
  hero: IndustryVisual;
  sections: ApplicationContentSection[];
  faqQuestion: string;
  faqAnswer: string;
  seoTitle: string;
  seoDescription: string;
  primaryKeyword: string;
  sourceVersion: string;
  industryIds?: string[];
  membershipIds?: string[];
  processCodes?: string[];
  engineeringReviewRequired?: boolean;
}): ApplicationContentDocument {
  return parseApplicationContentDocument({
    schemaVersion: 1,
    template: input.template,
    locale: "en",
    eyebrow: input.eyebrow,
    title: input.title,
    subtitle: input.subtitle,
    intro: input.intro,
    hero: {
      mediaAssetId: null,
      src: input.hero.src,
      mobileSrc: null,
      alt: input.hero.alt,
      caption: "",
      focalPoint: input.hero.focalPoint,
      fit: "cover",
    },
    sections: input.sections.map((entry, order) => ({ ...entry, order })),
    faqs: [{ id: "faq-01", question: input.faqQuestion, answer: input.faqAnswer, enabled: true, order: 0 }],
    cta: {
      title: "Discuss your manufacturing application",
      description: "Share the part, material, geometry and production requirements with the ZYRON engineering team.",
      primary: { label: "Talk to an Engineer", href: "/contact" },
      secondary: { label: "Explore Manufacturing Process", href: "/applications/processes" },
    },
    seo: {
      title: input.seoTitle,
      description: input.seoDescription,
      canonical: input.pathname,
      openGraphTitle: input.seoTitle,
      openGraphDescription: input.seoDescription,
      openGraphMediaId: null,
      robotsIndex: false,
      primaryKeyword: input.primaryKeyword,
    },
    provenance: {
      sourceVersion: input.sourceVersion,
      sourceIndustryIds: input.industryIds ?? [],
      sourceMembershipIds: input.membershipIds ?? [],
      processCodes: input.processCodes ?? [],
      engineeringReviewRequired: input.engineeringReviewRequired ?? true,
    },
  });
}

function draft(
  entityType: ApplicationEntityTypeValue,
  entityId: string,
  pathname: string,
  content: ApplicationContentDocument,
): ApplicationContentDraft {
  return { key: `${entityType.toLowerCase()}:${entityId}:en`, entityType, entityId, locale: "en", pathname, content };
}

export function buildApplicationsContentDrafts(dataset: ApplicationsDataset): ApplicationContentDraft[] {
  const plan = buildApplicationsImportPlan(dataset);
  const sourceVersion = dataset.metadata.version;
  const industryById = new Map(dataset.industries.map((entry) => [entry.industry_id, entry]));
  const membershipById = new Map(plan.memberships.map((entry) => [entry.id, entry]));
  const stepsByMembership = new Map<string, typeof plan.processSteps>();
  for (const step of plan.processSteps) {
    const rows = stepsByMembership.get(step.membershipId) ?? [];
    rows.push(step);
    stepsByMembership.set(step.membershipId, rows);
  }
  const membershipIdsByProduct = new Map<string, string[]>();
  for (const membership of plan.memberships) {
    const rows = membershipIdsByProduct.get(membership.productId) ?? [];
    rows.push(membership.id);
    membershipIdsByProduct.set(membership.productId, rows);
  }

  const hubPath = "/applications";
  const hub = draft("HUB", "hub", hubPath, document({
    template: "APPLICATIONS_HUB",
    pathname: hubPath,
    eyebrow: "APPLICATIONS & SOLUTIONS",
    title: "Sheet Metal Manufacturing Applications & Solutions",
    subtitle: "Engineered for What You Build.",
    intro: "Explore finished products, manufacturing processes and production solution pathways across the complete ZYRON applications knowledge system.",
    hero: APPLICATIONS_HERO_VISUAL,
    sections: [
      section({ id: "system-overview", type: "STAT_STRIP", title: "A Unified Manufacturing Data System", items: [
        item({ id: "industries", title: "22 Industries", description: "Manufacturing sectors represented in the supplied application database." }),
        item({ id: "applications", title: "392 Product Applications", description: "Source application memberships preserved across industries." }),
        item({ id: "processes", title: "14 Manufacturing Processes", description: "A consistent process taxonomy for route planning." }),
      ] }),
      section({ id: "featured-industries", type: "CARD_GRID", title: "Featured Industries", layoutVariant: "FEATURED", items: dataset.industries.slice(0, 6).map((industry) => {
        const visual = getIndustryVisual(industry.industry_id);
        return item({ id: industry.industry_id, title: industry.name_en, imageSrc: visual.src, imageAlt: visual.alt, href: `/applications/industries/${industry.slug}`, label: "View applications" });
      }) }),
      section({ id: "part-to-process", type: "PROCESS_ROUTE", title: "Part to Process: Find the Right Manufacturing Route", description: "Start with a finished part and review its source process routes before equipment selection.", items: plan.processes.slice(0, 8).map((process) => item({ id: process.code, title: process.nameEn, href: `/applications/processes/${slugify(process.nameEn)}` })) }),
      section({ id: "machine-families", type: "RELATED_LINKS", title: "Related Machine Families", items: [
        item({ id: "shearing", title: "Shearing Machines", href: "/products/series/shearing-machines" }),
        item({ id: "press-brakes", title: "Press Brakes & Folding Machines", href: "/products/series/bending-machines" }),
        item({ id: "laser", title: "Laser Cutting Machines", href: "/products/series/laser-cutting-machines" }),
        item({ id: "rolling", title: "Plate Rolling Machines", href: "/products/series/plate-rolling-machines" }),
      ] }),
    ],
    faqQuestion: "How should a manufacturing application route be selected?",
    faqAnswer: "Start with the finished part, material, geometry and production requirements, then review suitable processes and verified equipment with an engineer.",
    seoTitle: "Sheet Metal Manufacturing Applications & Solutions",
    seoDescription: "Explore sheet metal manufacturing applications, finished products, process routes and production solution pathways across 22 industrial sectors.",
    primaryKeyword: "sheet metal manufacturing applications",
    sourceVersion,
    industryIds: dataset.industries.map((entry) => entry.industry_id),
    membershipIds: dataset.products.map((entry) => entry.product_id),
    processCodes: dataset.process_catalog.map((entry) => entry.process_code),
  }));

  const directoryPath = "/applications/industries";
  const industryDirectory = draft("INDUSTRY_DIRECTORY", "industries", directoryPath, document({
    template: "INDUSTRY_DIRECTORY",
    pathname: directoryPath,
    eyebrow: "APPLICATIONS DIRECTORY",
    title: "Industries We Engineer For",
    subtitle: "22 manufacturing sectors. One connected application knowledge system.",
    intro: "Browse the supplied industry application inventory and move from each sector to its finished products and source manufacturing routes.",
    hero: APPLICATIONS_HERO_VISUAL,
    sections: [section({ id: "industry-directory", type: "CARD_GRID", title: "A Complete Industry Application Directory", layoutVariant: "DENSE", items: dataset.industries.map((industry) => {
      const visual = getIndustryVisual(industry.industry_id);
      return item({ id: industry.industry_id, title: industry.name_en, imageSrc: visual.src, imageAlt: visual.alt, href: `/applications/industries/${industry.slug}`, label: "View applications", metadata: { order: industry.order } });
    }) })],
    faqQuestion: "What information is available for each industry?",
    faqAnswer: "Each industry connects its supplied finished-product applications to reviewed process routes, technical notes and verified equipment links when available.",
    seoTitle: "Sheet Metal Manufacturing Industries | ZYRON",
    seoDescription: "Browse 22 industrial sectors and their sheet metal products, manufacturing processes and engineering application pathways.",
    primaryKeyword: "sheet metal manufacturing industries",
    sourceVersion,
    industryIds: dataset.industries.map((entry) => entry.industry_id),
  }));

  const industryDrafts = dataset.industries.map((industry) => {
    const memberships = plan.memberships.filter((entry) => entry.industryId === industry.industry_id);
    const productNames = memberships.slice(0, 4).map((entry) => entry.sourceData.name_en);
    const codes = [...new Set(memberships.flatMap((entry) => (stepsByMembership.get(entry.id) ?? []).map((step) => step.processId)))];
    const path = `/applications/industries/${industry.slug}`;
    const visual = getIndustryVisual(industry.industry_id);
    const intro = `${industry.name_en} applications in the supplied database include ${productNames.join(", ")}${memberships.length > 4 ? " and other fabricated products" : ""}. Each route remains an engineering draft until its process and equipment choices are reviewed for the actual part.`;
    return draft("INDUSTRY", industry.industry_id, path, document({
      template: "INDUSTRY_DETAIL",
      pathname: path,
      eyebrow: `INDUSTRY ${String(industry.order).padStart(2, "0")}`,
      title: `${industry.name_en} Manufacturing Applications`,
      subtitle: "Finished products, process routes and equipment relationships",
      intro,
      hero: visual,
      sections: [
        section({ id: "overview", type: "INTRO", title: "Industry Overview", description: intro }),
        section({ id: "finished-products", type: "PRODUCT_GRID", title: "Finished Products", items: memberships.map((membership) => item({
          id: membership.id,
          title: membership.sourceData.name_en,
          description: `Source application record for ${industry.name_en}.`,
          imageSrc: visual.src,
          imageAlt: `${membership.sourceData.name_en} manufacturing application`,
          href: `/applications/products/${plan.canonicalProducts.find((product) => product.id === membership.productId)!.slug}`,
          label: "View process route",
          metadata: { sourceProductId: membership.sourceProductId },
        })) }),
        section({ id: "process-matrix", type: "PROCESS_MATRIX", title: "Product to Process Matrix", layoutVariant: "TABLE", items: memberships.map((membership) => item({
          id: `route-${membership.id}`,
          title: membership.sourceData.name_en,
          metadata: { processCodes: (stepsByMembership.get(membership.id) ?? []).map((step) => step.processId) },
        })) }),
        section({ id: "technical-notes", type: "TECHNICAL_NOTES", title: "Technical Review Notes", description: "Process routes are representative source records. Final material, tooling, capacity and equipment selection require engineering review." }),
      ],
      faqQuestion: `How is equipment selected for ${industry.name_en} applications?`,
      faqAnswer: "Equipment is selected after confirming the product geometry, material, dimensions, production volume and the ordered process route. Candidate names are not treated as verified ZYRON products.",
      seoTitle: `${industry.name_en} Manufacturing Applications`,
      seoDescription: `Review finished products and source manufacturing process routes for ${industry.name_en}, with equipment relationships subject to engineering verification.`,
      primaryKeyword: `${industry.name_en.toLowerCase()} sheet metal manufacturing`,
      sourceVersion,
      industryIds: [industry.industry_id],
      membershipIds: memberships.map((entry) => entry.id),
      processCodes: codes,
    }));
  });

  const productDrafts = plan.canonicalProducts.map((product) => {
    const membershipIds = membershipIdsByProduct.get(product.id) ?? [];
    const memberships = membershipIds.map((id) => membershipById.get(id)!);
    const industryIds = [...new Set(memberships.map((entry) => entry.industryId))];
    const codes = [...new Set(membershipIds.flatMap((id) => (stepsByMembership.get(id) ?? []).map((step) => step.processId)))];
    const primaryIndustry = industryById.get(industryIds[0]);
    const visual = getIndustryVisual(industryIds[0]);
    const path = `/applications/products/${product.slug}`;
    const intro = `${product.nameEn} is represented in ${memberships.length === 1 ? `the ${primaryIndustry?.name_en ?? "supplied"} industry inventory` : `${memberships.length} supplied industry application records`}. The process sequence below preserves each source route and requires human engineering review before production use.`;
    return draft("PRODUCT", product.id, path, document({
      template: "PRODUCT_APPLICATION",
      pathname: path,
      eyebrow: "FINISHED PRODUCT APPLICATION",
      title: `${product.nameEn} Fabrication Process & Machines`,
      subtitle: "From source application record to reviewed production route",
      intro,
      hero: visual,
      sections: [
        section({ id: "product-overview", type: "INTRO", title: "Product Overview", description: intro }),
        section({ id: "industry-memberships", type: "CARD_GRID", title: "Industry Applications", items: memberships.map((membership) => item({
          id: membership.id,
          title: industryById.get(membership.industryId)?.name_en ?? membership.industryId,
          href: `/applications/industries/${industryById.get(membership.industryId)?.slug ?? ""}`,
          label: "View industry",
          metadata: { sourceProductId: membership.sourceProductId },
        })) }),
        section({ id: "process-route", type: "PROCESS_ROUTE", title: "Ordered Manufacturing Process", items: membershipIds.flatMap((membershipId) => (stepsByMembership.get(membershipId) ?? []).map((step) => item({
          id: step.id,
          title: step.sourceData.process_name_en,
          description: step.sourceData.stage_description,
          href: `/applications/processes/${slugify(step.sourceData.process_name_en)}`,
          metadata: { sourceProductId: membershipId, stageOrder: step.sourceData.stage_order, alternativeOption: step.sourceData.alternative_option, processCode: step.processId },
        }))) }),
        section({ id: "engineering-review", type: "TECHNICAL_NOTES", title: "Engineering Review Required", description: "Material grade, thickness, dimensions, tolerances, tooling, joining method and equipment capacity depend on the actual part and production requirements." }),
      ],
      faqQuestion: `What determines the production route for ${product.nameEn}?`,
      faqAnswer: "The final route depends on material, geometry, dimensions, tolerances, finish, joining requirements and production volume. The source routes shown are drafts for engineering review.",
      seoTitle: `${product.nameEn} Fabrication Process & Machines`,
      seoDescription: `Explore supplied industry memberships and ordered sheet metal process routes for ${product.nameEn}, with final equipment selection subject to review.`,
      primaryKeyword: `${product.nameEn.toLowerCase()} fabrication process`,
      sourceVersion,
      industryIds,
      membershipIds,
      processCodes: codes,
    }));
  });

  const processDirectoryPath = "/applications/processes";
  const processDirectory = draft("PROCESS_DIRECTORY", "processes", processDirectoryPath, document({
    template: "PROCESS_DIRECTORY",
    pathname: processDirectoryPath,
    eyebrow: "MANUFACTURING PROCESS",
    title: "Manufacturing Process Explorer",
    subtitle: "Fourteen process categories connected to finished products",
    intro: "Review the maintained process taxonomy and trace each operation to source product applications before selecting verified equipment.",
    hero: APPLICATIONS_HERO_VISUAL,
    sections: [section({ id: "process-catalog", type: "CARD_GRID", title: "Explore Manufacturing Processes", items: plan.processes.map((process) => item({
      id: process.code,
      title: process.nameEn,
      description: process.sourceData.notes,
      imageSrc: PROCESS_VISUALS[process.code] ?? APPLICATIONS_HERO_VISUAL.src,
      imageAlt: `${process.nameEn} equipment and process reference`,
      href: `/applications/processes/${slugify(process.nameEn)}`,
      label: "Explore process",
      metadata: { processCode: process.code },
    })) })],
    faqQuestion: "How are the manufacturing process categories used?",
    faqAnswer: "The categories provide a consistent vocabulary for ordered product routes. Actual operations and equipment still require part-specific engineering review.",
    seoTitle: "Sheet Metal Manufacturing Process Explorer",
    seoDescription: "Explore 14 sheet metal manufacturing process categories and the source product applications connected to each operation.",
    primaryKeyword: "sheet metal manufacturing processes",
    sourceVersion,
    processCodes: plan.processes.map((entry) => entry.code),
  }));

  const processDrafts = plan.processes.map((process) => {
    const relatedSteps = plan.processSteps.filter((step) => step.processId === process.code);
    const relatedMembershipIds = [...new Set(relatedSteps.map((step) => step.membershipId))];
    const relatedIndustryIds = [...new Set(relatedMembershipIds.map((id) => membershipById.get(id)!.industryId))];
    const path = `/applications/processes/${slugify(process.nameEn)}`;
    return draft("PROCESS", process.code, path, document({
      template: "PROCESS_DETAIL",
      pathname: path,
      eyebrow: `PROCESS ${process.code}`,
      title: `${process.nameEn} Process & Applications`,
      subtitle: "Operation context, related products and equipment review",
      intro: `${process.nameEn} appears in ${relatedSteps.length} supplied process-step options. Each occurrence remains connected to its original finished-product application and review status.`,
      hero: { src: PROCESS_VISUALS[process.code] ?? APPLICATIONS_HERO_VISUAL.src, alt: `${process.nameEn} manufacturing process equipment`, focalPoint: { x: 50, y: 50 } },
      sections: [
        section({ id: "process-overview", type: "INTRO", title: "Process Overview", description: process.sourceData.notes || `${process.nameEn} is maintained as process code ${process.code}.` }),
        section({ id: "related-products", type: "PRODUCT_GRID", title: "Related Finished Products", items: relatedMembershipIds.slice(0, 120).map((id) => {
          const membership = membershipById.get(id)!;
          const canonical = plan.canonicalProducts.find((product) => product.id === membership.productId)!;
          return item({ id, title: membership.sourceData.name_en, href: `/applications/products/${canonical.slug}`, label: "View application", metadata: { sourceProductId: id } });
        }) }),
        section({ id: "equipment-review", type: "EQUIPMENT", title: "Equipment Relationship", description: "Candidate equipment remains internal until it is verified and linked to an existing ZYRON catalog product or model." }),
      ],
      faqQuestion: `When is ${process.nameEn} appropriate?`,
      faqAnswer: "Suitability depends on the material, part geometry, required result, production volume and upstream or downstream operations. Confirm the route with an engineer.",
      seoTitle: `${process.nameEn} Process & Applications`,
      seoDescription: `Review ${process.nameEn.toLowerCase()} process context, related finished-product applications and verified equipment relationship rules.`,
      primaryKeyword: `${process.nameEn.toLowerCase()} process`,
      sourceVersion,
      industryIds: relatedIndustryIds,
      membershipIds: relatedMembershipIds,
      processCodes: [process.code],
    }));
  });

  const solutionPath = "/solutions/electrical-cabinet-manufacturing-line";
  const electricalMemberships = plan.memberships.filter((entry) => entry.industryId === "IND-01");
  const electricalCodes = [...new Set(electricalMemberships.flatMap((entry) => (stepsByMembership.get(entry.id) ?? []).map((step) => step.processId)))];
  const solution = draft("SOLUTION", "electrical-cabinet-manufacturing-line", solutionPath, document({
    template: "SOLUTION_DETAIL",
    pathname: solutionPath,
    eyebrow: "ILLUSTRATIVE PRODUCTION SOLUTION",
    title: "Electrical Cabinet Manufacturing Line & Equipment",
    subtitle: "A source-based process flow for engineering review",
    intro: "This illustrative solution organizes supplied electrical cabinet application routes into a station sequence. It is not an installed-line claim or a final equipment proposal.",
    hero: { src: "/_optimized/products/production-solutions/automated-bending.webp", alt: "Automated sheet metal bending production equipment", focalPoint: { x: 50, y: 50 } },
    sections: [
      section({ id: "input-output", type: "INTRO", title: "Input Material and Finished Parts", description: "Input material, finished enclosure type, dimensions and production volume must be confirmed before line configuration." }),
      section({ id: "stations", type: "PROCESS_ROUTE", title: "Station-by-Station Process Flow", items: electricalCodes.map((code, index) => {
        const process = plan.processes.find((entry) => entry.code === code)!;
        return item({ id: `station-${String(index + 1).padStart(2, "0")}`, title: process.nameEn, description: "Equipment selection pending engineering and catalog verification.", href: `/applications/processes/${slugify(process.nameEn)}`, metadata: { processCode: code, position: index + 1 } });
      }) }),
      section({ id: "quality-risks", type: "TECHNICAL_NOTES", title: "Configuration and Quality Review", description: "Material, cut quality, forming sequence, joining, finishing, handling and inspection requirements must be reviewed for the actual product." }),
    ],
    faqQuestion: "Is this a confirmed installed electrical cabinet line?",
    faqAnswer: "No. It is an illustrative source-based solution draft. A production proposal requires product drawings, capacity requirements and verified equipment selection.",
    seoTitle: "Electrical Cabinet Manufacturing Line & Equipment",
    seoDescription: "Review an illustrative electrical cabinet manufacturing process flow and the information required for a verified production line proposal.",
    primaryKeyword: "electrical cabinet manufacturing line",
    sourceVersion,
    industryIds: ["IND-01"],
    membershipIds: electricalMemberships.map((entry) => entry.id),
    processCodes: electricalCodes,
  }));

  return [hub, industryDirectory, ...industryDrafts, ...productDrafts, processDirectory, ...processDrafts, solution];
}
