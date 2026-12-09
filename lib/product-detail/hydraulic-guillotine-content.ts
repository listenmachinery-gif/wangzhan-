import type { PageDocument } from "@/lib/page-builder/schema";
import { PRODUCT_DETAIL_HERO_BACKGROUND, productDetailPageContentSchema, type ProductDetailPageContent } from "@/lib/product-detail/schema";

const MACHINE_IMAGE = "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-white.webp";
const MACHINE_ALT = "ZYRON hydraulic guillotine shearing machine";
export const HYDRAULIC_GUILLOTINE_OVERWRITING_RELEASE_FINGERPRINT = "hydraulic-guillotine-reference-2026-12-09-v4";
export const HYDRAULIC_GUILLOTINE_RELEASE_FINGERPRINT = "hydraulic-guillotine-reference-2026-12-09-v5-preserve-cms";
export const HYDRAULIC_GUILLOTINE_OBSOLETE_OVERVIEW_DESCRIPTION = "Designed for dependable straight-line sheet cutting, this hydraulic guillotine platform combines a rigid frame, guided blade motion and configurable controls for consistent workshop production.";
export const HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS = {
  overview: "",
  "core-advantages": "Six coordinated systems support structural rigidity, controlled cutting force, stable material positioning and repeatable daily production.",
  "material-versatility": "Review common sheet materials for preliminary machine selection, then confirm grade, tensile strength, thickness and the required cutting length with the selected model.",
  "industry-applications": "From general sheet-metal workshops to HVAC, enclosures and fabricated components, the machine supports repeatable blank preparation across varied production environments.",
} as const;

export function upgradeHydraulicGuillotineProductDetailContent(content: ProductDetailPageContent): ProductDetailPageContent {
  if (content.slug !== "hydraulic-guillotine-shear") {
    throw new Error("Hydraulic guillotine upgrade only supports hydraulic-guillotine-shear.");
  }

  const technical = content.sections["technical-specifications"];

  return productDetailPageContentSchema.parse({
    ...content,
    sourceFingerprint: HYDRAULIC_GUILLOTINE_RELEASE_FINGERPRINT,
    migrationStatus: "ready",
    reviewNotes: [],
    hero: {
      ...content.hero,
      eyebrow: "PRECISION SHEET METAL CUTTING",
      title: "Hydraulic Guillotine Shearing Machine",
      tagline: "Precision Cutting. Consistent Performance.",
      paragraphs: [
        "Engineered for accurate and reliable sheet metal cutting, ZYRON hydraulic guillotine shearing machines combine a rigid welded steel frame, a precision-guided blade beam, and a powerful hydraulic drive system to deliver clean cutting edges, dimensional consistency, and dependable performance.",
      ],
      highlights: ["Rigid Construction", "Precision Cutting", "Reliable Hydraulic System"],
      image: MACHINE_IMAGE,
      imageAlt: MACHINE_ALT,
      backgroundImage: PRODUCT_DETAIL_HERO_BACKGROUND,
      imagePosition: "center",
      imageScale: 1.08,
      primaryCta: { label: "Request a Quote", href: "#request-a-quote" },
      secondaryCta: { label: "View Specifications", href: "#technical-specifications" },
    },
    sections: {
      ...content.sections,
      overview: {
        eyebrow: "01 / PRODUCT OVERVIEW",
        title: "Hydraulic Guillotine Shearing Machine",
        description: "",
        paragraphs: [
          "ZYRON hydraulic guillotine shearing machines are engineered for precise and reliable cutting of metal sheets and plates. Featuring a rigid welded frame and a hydraulically driven, vertically guided blade beam, the machines deliver stable cutting performance, clean edges, and consistent results across a wide range of material thicknesses.",
          "Adjustable blade clearance, configurable rake angle control, and precise backgauge positioning help optimize cutting quality and efficiency. With optional NC/CNC control systems and flexible configurations, ZYRON provides dependable shearing solutions designed for long-term reliability, operational efficiency, and demanding production requirements.",
        ],
        highlights: [
          { label: "Rigid Welded Frame", value: "Structural stability for heavy-duty use" },
          { label: "Vertical Blade Guidance", value: "Consistent, straight shearing motion" },
          { label: "NC / CNC Ready", value: "Flexible control for production requirements" },
        ],
        image: { src: MACHINE_IMAGE, alt: MACHINE_ALT, caption: "" },
      },
      "core-advantages": {
        eyebrow: "CORE ADVANTAGES",
        title: "Why Choose a Hydraulic Guillotine Shear?",
        description: HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["core-advantages"],
        items: [
          { id: "welded-steel-frame", title: "Welded Steel Frame", description: "The all-steel welded structure provides the rigidity required for stable shearing and long-term workshop use.", image: "", imageAlt: "" },
          { id: "hydraulic-transmission", title: "Hydraulic Transmission", description: "The hydraulic system provides smooth, reliable cutting force for suitable sheet materials and model capacities.", image: "", imageAlt: "" },
          { id: "hold-down-cylinders", title: "Hold-down Cylinders", description: "The hold-down device stabilizes the workpiece before cutting to support cleaner, more consistent results.", image: "", imageAlt: "" },
          { id: "adjustable-blade-clearance", title: "Adjustable Blade Clearance", description: "Blade clearance can be matched to different sheet thicknesses to support cutting quality and blade life.", image: "", imageAlt: "" },
          { id: "back-gauge-system", title: "Back Gauge System", description: "The back gauge supports repeatable cutting lengths for daily batch production and fixed-size blanks.", image: "", imageAlt: "" },
          { id: "front-support-squaring-arm", title: "Front Support and Squaring Arm", description: "Front support and alignment references help operators load, square and position the sheet safely.", image: "", imageAlt: "" },
        ],
      },
      "product-details": {
        eyebrow: "PRODUCT DETAILS",
        title: "Precision in Every Functional Detail",
        description: "Explore the systems that support stable cutting, accurate positioning and dependable daily operation.",
        items: [
          { id: "hydraulic-drive-system", image: MACHINE_IMAGE, alt: MACHINE_ALT, caption: "", componentName: "Hydraulic Drive System", technicalDescription: "Provides controlled cutting force through the guillotine cycle." },
          { id: "guillotine-cutting-structure", image: "/_optimized/products/shearing/small-electric/details/high-alloy-tool-steel-blade-clean.webp", alt: "Shearing blade assembly", caption: "", componentName: "Guillotine Cutting Structure", technicalDescription: "Uses near-linear guided blade-holder movement for dependable straight shearing." },
          { id: "hold-down-device", image: "/_optimized/products/shearing/small-electric/details/polyurethane-hold-down-system-clean.webp", alt: "Sheet hold-down device", caption: "", componentName: "Hold-down Device", technicalDescription: "Secures the sheet before cutting to reduce material movement." },
          { id: "back-gauge-positioning", image: "/_optimized/products/shearing/small-electric/details/manual-backgauge-clean.webp", alt: "Back gauge positioning assembly", caption: "", componentName: "Back Gauge Positioning", technicalDescription: "Supports repeatable cutting dimensions according to the selected control configuration." },
          { id: "front-support-arms", image: "/_optimized/products/shearing/small-electric/details/ball-transfer-units-clean.webp", alt: "Sheet support and transfer surface", caption: "", componentName: "Front Support Arms", technicalDescription: "Carry and guide the sheet during loading, alignment and positioning." },
          { id: "blade-clearance-adjustment", image: "/_optimized/products/shearing/small-electric/details/brake-assembly-clean.webp", alt: "Blade clearance adjustment assembly", caption: "", componentName: "Blade Clearance Adjustment", technicalDescription: "Allows setup for different material thicknesses and cutting requirements." },
        ],
      },
      "material-versatility": {
        eyebrow: "MATERIAL VERSATILITY",
        title: "Materials",
        description: HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["material-versatility"],
        items: [
          { id: "mild-steel", material: "Mild Steel", capability: "Capability for Mild Steel must follow the selected model specification.", limitations: "Confirm material grade and selected machine capacity before production.", verified: true, image: "/products/foot-shear-content/material-mild-steel.webp", imageAlt: "Mild steel sheets" },
          { id: "stainless-steel", material: "Stainless Steel", capability: "Maximum cutting thickness varies with tensile strength and machine configuration.", limitations: "Confirm tensile strength and selected machine capacity before production.", verified: true, image: "/products/foot-shear-content/material-stainless-steel.webp", imageAlt: "Stainless steel sheets" },
          { id: "galvanized-sheet", material: "Galvanized Sheet", capability: "Suitable for repeatable production with correct blade clearance setup.", limitations: "Confirm coating condition and correct blade clearance before production.", verified: true, image: "/products/foot-shear-content/material-galvanized-steel.webp", imageAlt: "Galvanized steel sheets" },
          { id: "aluminum-plate", material: "Aluminum Plate", capability: "Supports clean blanking with proper specification selection.", limitations: "Confirm alloy, temper and selected machine capacity before production.", verified: true, image: "/products/foot-shear-content/material-aluminum.webp", imageAlt: "Aluminum sheets" },
          { id: "copper-plate", material: "Copper Plate", capability: "Capability must be confirmed according to material strength and machine configuration.", limitations: "Confirm material condition and required cut quality before production.", verified: true, image: "/products/foot-shear-content/material-copper.webp", imageAlt: "Copper sheets" },
          { id: "brass-sheet", material: "Brass Sheet", capability: "Cutting range depends on the selected model and final application requirement.", limitations: "Confirm alloy condition and selected machine capacity before production.", verified: true, image: "/products/foot-shear-content/material-brass.webp", imageAlt: "Brass sheets" },
        ],
        note: "Maximum cutting thickness varies with tensile strength and machine configuration. Confirm the final capacity through machine selection.",
      },
      "technical-specifications": {
        ...technical,
        eyebrow: "TECHNICAL SPECIFICATIONS",
        title: "Hydraulic Guillotine Shear Technical Parameters",
        description: "The hydraulic guillotine shearing machine is used for straight-line cutting and blanking of metal plates. It is commonly applied in sheet metal processing, machinery manufacturing, steel structure fabrication, stainless steel processing, cabinet and enclosure manufacturing, and ventilation duct production.",
        note: technical.note || "Specifications are subject to the selected model and confirmed quotation.",
      },
      "optional-configurations": {
        eyebrow: "OPTIONAL CONFIGURATIONS",
        title: "Flexible Machine Upgrades",
        description: "Tailor Your Hydraulic Guillotine Shearing Machine to Your Production Needs.",
        items: [
          { id: "cnc-control-system", title: "CNC Control System", description: "Touchscreen programming for multi-step shearing parameters.", image: "/_optimized/products/detail-control-box.webp", imageAlt: "CNC control system", compatibleModels: [], availability: "optional" },
          { id: "automatic-blade-gap", title: "Automatic Blade Gap Adjustment", description: "Matches blade clearance to thickness and material type.", image: "/_optimized/products/shearing/small-electric/details/high-alloy-tool-steel-blade-clean.webp", imageAlt: "Blade gap adjustment assembly", compatibleModels: [], availability: "optional" },
          { id: "automatic-rake-angle", title: "Automatic Rake Angle Adjustment", description: "Optimizes cutting angle according to sheet requirements.", image: "/_optimized/products/shearing/small-electric/details/polyurethane-hold-down-system-clean.webp", imageAlt: "Automatic rake angle adjustment", compatibleModels: [], availability: "optional" },
          { id: "servo-backgauge", title: "Servo-Driven Backgauge", description: "Improves positioning response and repeatability.", image: "/_optimized/products/shearing/small-electric/details/manual-backgauge-clean.webp", imageAlt: "Servo driven backgauge", compatibleModels: [], availability: "optional" },
          { id: "extended-backgauge", title: "Extended Backgauge Stroke", description: "Supports larger sheet positioning requirements.", image: "/_optimized/products/shearing/small-electric/details/manual-backgauge-clean.webp", imageAlt: "Extended backgauge", compatibleModels: [], availability: "optional" },
          { id: "pneumatic-sheet-support", title: "Pneumatic Sheet Support System", description: "Helps support wide or thin sheets during operation.", image: "/_optimized/products/shearing/small-electric/details/ball-transfer-units-clean.webp", imageAlt: "Pneumatic sheet support system", compatibleModels: [], availability: "optional" },
          { id: "safety-protection", title: "Safety Protection Upgrade", description: "Light curtain or rear safety protection for safer use.", image: "/_optimized/products/shearing/small-electric/details/electrical-control-box-clean.webp", imageAlt: "Safety protection equipment", compatibleModels: [], availability: "optional" },
          { id: "blade-material", title: "Blade Material Upgrade", description: "Enhanced blade life for demanding materials.", image: "/_optimized/products/shearing/core-components/precision-shearing-blades.webp", imageAlt: "Precision shearing blades", compatibleModels: [], availability: "optional" },
        ],
      },
      "industry-applications": {
        eyebrow: "INDUSTRY APPLICATIONS",
        title: "Where Hydraulic Guillotine Shears Add Value",
        description: HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["industry-applications"],
        items: [
          { id: "sheet-metal-workshops", title: "Sheet Metal Fabrication Workshops", description: "Prepare straight blanks efficiently for bending, welding and general fabricated components.", productOrPart: "Batch Production", image: "/products/foot-shear-content/material-mild-steel.webp", imageAlt: "Sheet metal blanks in a fabrication workshop", href: "/products/hydraulic-guillotine-shear" },
          { id: "hvac-duct", title: "HVAC Duct Production", description: "Cut galvanized sheet before beading, lock forming, folding and rectangular duct assembly.", productOrPart: "Dimensional Consistency", image: "/_optimized/products/applications/hvac-ductwork.webp", imageAlt: "HVAC duct production", href: "/products/hydraulic-guillotine-shear" },
          { id: "electrical-cabinet", title: "Electrical Cabinet Manufacturing", description: "Produce repeatable enclosure and panel blanks before punching, bending and cabinet assembly.", productOrPart: "Workshop Flexibility", image: "/_optimized/products/applications/enclosures-cabinets.webp", imageAlt: "Electrical cabinet manufacturing", href: "/products/hydraulic-guillotine-shear" },
          { id: "stainless-kitchen", title: "Stainless Steel Kitchen Equipment", description: "Prepare suitable stainless sheet blanks for sinks, counters, cabinets and commercial kitchen products.", productOrPart: "Clean Blanking", image: "/_optimized/products/single-table-fiber-laser-cutting-machine-applications/kitchen-equipment.webp", imageAlt: "Stainless steel kitchen equipment", href: "/products/hydraulic-guillotine-shear" },
          { id: "metal-doors-windows", title: "Metal Doors and Windows", description: "Cut sheet components to consistent lengths before profiling, bending and frame fabrication.", productOrPart: "Repeatable Lengths", image: "/_optimized/products/sheet-and-tube-fiber-laser-cutting-machine-applications/metal-door-window-parts.webp", imageAlt: "Metal doors and windows", href: "/products/hydraulic-guillotine-shear" },
          { id: "steel-structure", title: "General Steel Structure Parts", description: "Support routine blanking for brackets, covers and light structural sheet components.", productOrPart: "Straight Sheet Parts", image: "/_optimized/products/electro-hydraulic-servo-cnc-press-brake-applications/steel-structure-components.webp", imageAlt: "General steel structure parts", href: "/products/hydraulic-guillotine-shear" },
        ],
      },
      "request-a-quote": {
        ...content.sections["request-a-quote"],
        eyebrow: "REQUEST A QUOTE",
        title: "Need a Sheet Metal Cutting Solution for Your Workshop?",
        description: "Send us your material, thickness, cutting length and production requirements. We will recommend a suitable hydraulic shearing machine configuration.",
        services: [
          { id: "machine-selection", number: "01", title: "Machine Selection", description: "Application-based equipment guidance." },
          { id: "capacity-review", number: "02", title: "Capacity Review", description: "Material, dimensions and production requirement review." },
          { id: "configuration-support", number: "03", title: "Configuration Support", description: "Controls, tooling and optional equipment review." },
          { id: "detailed-quotation", number: "04", title: "Detailed Quotation", description: "A clear commercial scope after technical confirmation." },
        ],
        formHeading: "Tell Us About Your Project",
        formDescription: "The selected product, Hydraulic Guillotine Shear, will be included with your inquiry.",
        submitLabel: "Request a Quote",
      },
    },
    seo: {
      ...content.seo,
      title: "Hydraulic Guillotine Shearing Machine | ZYRON",
      description: "Explore the ZYRON hydraulic guillotine shearing machine, its rigid welded frame, guided blade beam, material capability, options, applications and verified technical specifications.",
      openGraphImage: MACHINE_IMAGE,
      openGraphImageAlt: MACHINE_ALT,
    },
  });
}

export function upgradeHydraulicGuillotineProductDetailDocument(document: PageDocument): PageDocument {
  let upgraded = false;
  const nodes = document.nodes.map((node) => {
    if (node.type !== "PRODUCT_DETAIL_PAGE") return node;
    const content = productDetailPageContentSchema.parse(node.content);
    if (content.slug !== "hydraulic-guillotine-shear") return node;
    upgraded = true;
    return { ...node, content: upgradeHydraulicGuillotineProductDetailContent(content) };
  });
  if (!upgraded) throw new Error("Managed hydraulic guillotine product detail node was not found.");
  return { ...document, nodes };
}

export function restoreHydraulicGuillotineProductDetailContent(content: ProductDetailPageContent): ProductDetailPageContent {
  if (content.slug !== "hydraulic-guillotine-shear") {
    throw new Error("Hydraulic guillotine restoration only supports hydraulic-guillotine-shear.");
  }

  return productDetailPageContentSchema.parse({
    ...content,
    sourceFingerprint: HYDRAULIC_GUILLOTINE_RELEASE_FINGERPRINT,
    sections: {
      ...content.sections,
      overview: {
        ...content.sections.overview,
        description: content.sections.overview.description.trim() === HYDRAULIC_GUILLOTINE_OBSOLETE_OVERVIEW_DESCRIPTION ? "" : content.sections.overview.description,
      },
      "core-advantages": {
        ...content.sections["core-advantages"],
        description: content.sections["core-advantages"].description.trim() || HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["core-advantages"],
      },
      "material-versatility": {
        ...content.sections["material-versatility"],
        description: content.sections["material-versatility"].description.trim() || HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["material-versatility"],
      },
      "industry-applications": {
        ...content.sections["industry-applications"],
        description: content.sections["industry-applications"].description.trim() || HYDRAULIC_GUILLOTINE_SECTION_DESCRIPTIONS["industry-applications"],
      },
    },
  });
}

export function restoreHydraulicGuillotineProductDetailDocument(document: PageDocument): PageDocument {
  let restored = false;
  const nodes = document.nodes.map((node) => {
    if (node.type !== "PRODUCT_DETAIL_PAGE") return node;
    const content = productDetailPageContentSchema.parse(node.content);
    if (content.slug !== "hydraulic-guillotine-shear") return node;
    restored = true;
    return { ...node, content: restoreHydraulicGuillotineProductDetailContent(content) };
  });
  if (!restored) throw new Error("Managed hydraulic guillotine product detail node was not found.");
  return { ...document, nodes };
}

function hasHydraulicGuillotineFingerprint(document: PageDocument, fingerprint: string) {
  return document.nodes.some((node) => node.type === "PRODUCT_DETAIL_PAGE"
    && productDetailPageContentSchema.safeParse(node.content).data?.slug === "hydraulic-guillotine-shear"
    && productDetailPageContentSchema.safeParse(node.content).data?.sourceFingerprint === fingerprint);
}

export function selectHydraulicGuillotineRecoveryDocument(currentPublished: PageDocument, publishedHistory: PageDocument[]) {
  if (!hasHydraulicGuillotineFingerprint(currentPublished, HYDRAULIC_GUILLOTINE_OVERWRITING_RELEASE_FINGERPRINT)) {
    return currentPublished;
  }
  return publishedHistory.find((document) => !hasHydraulicGuillotineFingerprint(document, HYDRAULIC_GUILLOTINE_OVERWRITING_RELEASE_FINGERPRINT))
    ?? currentPublished;
}
