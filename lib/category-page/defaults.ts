import type { PageDocument, PageNode } from "@/lib/page-builder/schema";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";
import { SHEARING_OVERVIEW_DESIGN_CONTENT } from "@/lib/category-page/shearing-overview";
import { BENDING_OVERVIEW_DIAGRAM_CONTENT } from "@/lib/category-page/bending-overview";
import { LASER_OVERVIEW_DIAGRAM_CONTENT } from "@/lib/category-page/laser-overview";
import { createLaserProductRangeContent } from "@/lib/category-page/laser-product-range";
import { createLaserComparisonContent } from "@/lib/category-page/laser-comparison";
import { SHEARING_COMPARISON_DESIGN_CONTENT } from "@/lib/category-page/shearing-comparison";
import { DEFAULT_SHEARING_SELECTOR_CONTENT } from "@/lib/category-page/shearing-selector";
import { DEFAULT_LASER_POWER_SELECTOR_CONTENT } from "@/lib/category-page/laser-power-calculator";
import { BENDING_TONNAGE_CALCULATOR_CONTENT } from "@/lib/category-page/bending-tonnage-calculator";
import { createShearingFaqNode } from "@/lib/category-page/shearing-faq-document";
import { createBendingFaqContent } from "@/lib/category-page/bending-faq-document";
import { createLaserFaqContent } from "@/lib/category-page/laser-faq-document";
import { createShearingCoreComponentsNode } from "@/lib/category-page/shearing-core-components-document";
import { createShearingInquiryNode } from "@/lib/category-page/shearing-inquiry-document";
import { productPublicPath } from "@/lib/products/public-product-url";

type Profile = {
  overviewTitle: string;
  definition: string;
  principle: string;
  applications: Array<{ title: string; description: string }>;
  factors: Array<{ title: string; description: string }>;
  accessories: Array<{ title: string; description: string }>;
  faqs: Array<{ question: string; answer: string }>;
};

const profiles: Record<string, Profile> = {
  "shearing-machines": {
    overviewTitle: "What Is a Shearing Machine?",
    definition: "A shearing machine separates sheet or plate along a straight cutting line. The suitable machine depends on the material, maximum thickness, required cutting length and the production workflow around the cut.",
    principle: "The upper and lower blades pass one another with controlled clearance to create a straight cut. Drive type, frame structure, blade geometry and backgauge configuration determine how the machine fits a particular cutting task.",
    applications: [
      { title: "Sheet Metal Fabrication", description: "Preparing straight blanks for cabinets, enclosures and general fabricated components." },
      { title: "HVAC Manufacturing", description: "Cutting sheet before beading, locking, folding and duct assembly operations." },
      { title: "Electrical Equipment", description: "Producing repeatable sheet blanks for panels, boxes and equipment housings." },
      { title: "Metal Service Workshops", description: "Flexible straight cutting for varied daily sheet-processing requirements." },
    ],
    factors: [
      { title: "Material type", description: "Confirm the material grade and strength before selecting capacity." },
      { title: "Maximum thickness", description: "Use verified ZYRON capacity data for the actual material." },
      { title: "Cutting length", description: "Match the usable blade length to the largest sheet width." },
      { title: "Backgauge method", description: "Choose manual, motorized, NC or CNC positioning around repeatability needs." },
      { title: "Control system", description: "Match control complexity to batch size, operator workflow and changeover frequency." },
    ],
    accessories: [
      { title: "Shearing Blades", description: "Blade material and geometry selected around the processed material and maintenance plan." },
      { title: "Backgauge", description: "Positioning equipment for repeatable blank dimensions." },
      { title: "Front Support", description: "Support solutions for handling sheet safely and consistently before cutting." },
    ],
    faqs: [
      { question: "Which information is needed to select a shearing machine?", answer: "Share the material, maximum thickness, maximum cutting length, expected daily workload and preferred positioning method. ZYRON can then recommend an appropriate configuration using verified machine data." },
      { question: "How do I compare electric and hydraulic shearing machines?", answer: "Compare the material and thickness range, working length, production frequency, control requirements and maintenance preferences. The best drive type depends on the actual cutting task rather than one specification alone." },
      { question: "Can the backgauge and front support be configured?", answer: "Available configurations depend on the selected machine series. Include sheet size, target accuracy and material-handling requirements in the inquiry so compatible options can be confirmed." },
    ],
  },
  "bending-machines": {
    overviewTitle: "What Is a Bending Machine?",
    definition: "A bending machine forms sheet metal to a controlled angle or profile. ZYRON's range covers workshop folding through CNC press-brake production, allowing the process to be matched to part geometry and output requirements.",
    principle: "A punch, beam or folding tool applies controlled force while tooling and positioning establish the bend line. Tonnage, working length, tooling, control system and backgauge capability must be considered together.",
    applications: [
      { title: "Cabinets & Enclosures", description: "Forming panels, doors, trays and structural sections for industrial housings." },
      { title: "HVAC Fabrication", description: "Folding duct panels, transitions and sheet-metal fittings." },
      { title: "Metal Furniture", description: "Creating repeatable profiles for frames, shelves and fabricated assemblies." },
      { title: "Precision Components", description: "Controlled forming for parts that require repeatable bend position and angle." },
    ],
    factors: [
      { title: "Bending tonnage", description: "Determine force from the real material, thickness, bend length and tooling method." },
      { title: "Bending length", description: "Match the working width to the longest part while considering tooling access." },
      { title: "Material and thickness", description: "Material strength and thickness influence force, tooling and springback." },
      { title: "Tooling", description: "Select punches, dies and clamping around the required profiles and changeovers." },
      { title: "Control and backgauge", description: "Choose the controller and backgauge axes around part complexity and repeatability." },
    ],
    accessories: [
      { title: "Press Brake Tooling", description: "Punch and die combinations configured for the required materials and profiles." },
      { title: "Backgauge", description: "Positioning systems selected around part geometry and production workflow." },
      { title: "Compensation System", description: "Deflection-management options for consistent bending along the working length." },
    ],
    faqs: [
      { question: "What information is required for press-brake selection?", answer: "Provide material grade, thickness, maximum bend length, part drawings, target angles, batch size and automation expectations. Verified calculations can then be made for a suitable configuration." },
      { question: "How should tooling be selected?", answer: "Tooling depends on the material, thickness, inside radius, bend angle, profile clearance and production method. Drawings are the most reliable basis for confirmation." },
      { question: "Which control level is appropriate?", answer: "The right control system depends on part complexity, changeover frequency, operator workflow and required repeatability. ZYRON can compare suitable NC and CNC configurations against your parts." },
    ],
  },
  "laser-cutting-machines": {
    overviewTitle: "What Is a Fiber Laser Cutting Machine?",
    definition: "A fiber laser cutting machine uses a focused laser beam and controlled motion to separate sheet or tube profiles from digital cutting data. Configuration depends on material, thickness, work size and production flow.",
    principle: "The laser source, optical system, cutting head, assist gas and motion platform work together to create the programmed path. Power alone does not define the result; material handling, extraction, software and process setup also matter.",
    applications: [
      { title: "Sheet Metal Processing", description: "Cutting nested profiles for fabricated components and assemblies." },
      { title: "Tube Fabrication", description: "Processing round, square and profile tube with a compatible tube system." },
      { title: "Machinery Components", description: "Producing blanks and detailed profiles for equipment manufacturing." },
      { title: "Metal Furniture", description: "Preparing sheet and tube parts for welded and formed structures." },
    ],
    factors: [
      { title: "Laser power", description: "Select verified power around the real material mix and maximum thickness." },
      { title: "Material", description: "Confirm every material grade and surface condition expected in production." },
      { title: "Plate thickness", description: "Consider common work as well as occasional maximum thickness requirements." },
      { title: "Working area", description: "Match table or tube capacity to stock size and material flow." },
      { title: "Cutting objective", description: "Balance quality, throughput, automation and operating workflow." },
    ],
    accessories: [
      { title: "Cutting Head", description: "Optical and sensing configuration matched to the selected laser platform." },
      { title: "Laser Source", description: "Source selection based on verified application and material requirements." },
      { title: "Nozzles & Consumables", description: "Process consumables planned around material, assist gas and maintenance." },
    ],
    faqs: [
      { question: "How is laser power selected?", answer: "Power should be assessed together with material, thickness, required edge quality, throughput and operating cost. Share the full production mix rather than only the thickest plate." },
      { question: "Do I need a single table or exchange table?", answer: "The decision depends on loading workflow, utilization target, floor space and automation plan. An exchange table can reduce waiting between jobs when the surrounding process supports it." },
      { question: "Can sheet and tube processing be combined?", answer: "Integrated platforms are available for suitable production needs. Confirm tube profiles, dimensions, lengths and sheet requirements so the practical configuration can be evaluated." },
    ],
  },
  "plate-rolling-machines": {
    overviewTitle: "What Is a Plate Rolling Machine?",
    definition: "A plate rolling machine forms flat material into cylinders, arcs or related curved profiles. The correct structure depends on plate properties, working width, target diameter and pre-bending requirements.",
    principle: "Driven and positioning rolls apply progressive force as the plate passes through the machine. Roll arrangement, support systems and control strategy influence handling, pre-bending and repeatability.",
    applications: [
      { title: "Tank Manufacturing", description: "Rolling cylindrical shells and curved sections for fabricated tanks." },
      { title: "Pressure-Vessel Components", description: "Preparing curved plate sections for qualified downstream fabrication." },
      { title: "Duct & Ventilation", description: "Forming round and curved sheet components for airflow systems." },
      { title: "General Metal Forming", description: "Producing cylinders, arcs and curved parts for industrial assemblies." },
    ],
    factors: [
      { title: "Plate thickness", description: "Use material-specific verified capacity rather than nominal thickness alone." },
      { title: "Plate width", description: "Confirm the maximum working width and typical part mix." },
      { title: "Rolling diameter", description: "Define the smallest required finished diameter for each material." },
      { title: "Pre-bending requirement", description: "Assess acceptable straight ends and the required edge pre-bending process." },
      { title: "Number of rolls", description: "Compare two-, three- and four-roll workflows around loading and automation." },
    ],
    accessories: [
      { title: "Roll Sets", description: "Roll material, geometry and finish matched to the forming application." },
      { title: "Side Supports", description: "Workpiece support for controlling larger shells during rolling." },
      { title: "Top Support", description: "Optional handling support for selected large-diameter workpieces." },
    ],
    faqs: [
      { question: "Which plate information is needed for selection?", answer: "Provide material grade, thickness, width, target inside diameter, part weight and any cone or pre-bending requirements." },
      { question: "How do three-roll and four-roll machines differ?", answer: "They use different loading, clamping and roll-positioning workflows. The appropriate choice depends on part range, handling method, pre-bending expectations and automation goals." },
      { question: "When are side or top supports useful?", answer: "Supports can help control larger curved workpieces during forming. Their suitability depends on diameter, plate weight and the chosen machine structure." },
    ],
  },
  "press-machines": {
    overviewTitle: "What Is a Hydraulic Press?",
    definition: "A hydraulic press applies controlled force through a hydraulic system for forming, correction, assembly and related production operations. The working envelope and process determine the required configuration.",
    principle: "Hydraulic pressure moves the slide through a controlled stroke while the frame and working table carry the forming load. Nominal force, table size, stroke, daylight and control sequence must match the real tool and part.",
    applications: [
      { title: "Forming Operations", description: "Applying controlled force to shape compatible materials with dedicated tooling." },
      { title: "Assembly", description: "Press-fitting and related assembly tasks with a defined working envelope." },
      { title: "Correction", description: "Controlled straightening and correction processes for suitable components." },
      { title: "Production Tooling", description: "Supporting repeatable die-based operations after technical confirmation." },
    ],
    factors: [
      { title: "Nominal force", description: "Calculate required force from the actual process, material and tooling." },
      { title: "Table size", description: "Confirm tool footprint, loading access and workpiece support." },
      { title: "Stroke", description: "Match slide travel to the forming or assembly sequence." },
      { title: "Daylight", description: "Allow for tooling height, part loading and finished-part removal." },
      { title: "Forming process", description: "Define cycle, control, safety and repeatability requirements." },
    ],
    accessories: [
      { title: "Press Tooling", description: "Custom tooling developed from confirmed part and process requirements." },
      { title: "Hydraulic Components", description: "Compatible components selected for the machine's verified hydraulic design." },
      { title: "Working Table Options", description: "Table and support configurations matched to tooling and handling." },
    ],
    faqs: [
      { question: "How is press capacity determined?", answer: "Capacity must be calculated from the actual forming, assembly or correction process. Supply drawings, material data, tool information and the intended cycle." },
      { question: "Which working dimensions should be confirmed?", answer: "Confirm table size, stroke, daylight, tool height, loading direction and the space needed to remove the finished part." },
      { question: "Can a press be configured for a dedicated process?", answer: "Custom configurations can be evaluated from complete process information. Final capability should be confirmed through an engineering review before publication or order." },
    ],
  },
  "rectangular-duct-production": {
    overviewTitle: "What Is Rectangular Duct Production Equipment?",
    definition: "Rectangular duct production equipment prepares, forms and closes sheet-metal components used in ventilation systems. A line can combine standalone machines or coordinated automated processes.",
    principle: "Sheet passes through cutting, notching, beading, locking, flanging, folding and closing operations selected for the required duct standard and factory workflow.",
    applications: [
      { title: "HVAC Duct Factories", description: "Producing rectangular duct sections and fittings for ventilation projects." },
      { title: "Mechanical Contractors", description: "Supporting project-specific duct fabrication and installation schedules." },
      { title: "Building Services", description: "Preparing ductwork for commercial and industrial air-distribution systems." },
      { title: "Ventilation Workshops", description: "Combining standalone forming machines around available space and output needs." },
    ],
    factors: [
      { title: "Sheet thickness", description: "Confirm material and working range for every required operation." },
      { title: "Duct dimensions", description: "Define minimum and maximum duct sizes and fitting requirements." },
      { title: "Flange type", description: "Match forming equipment to the specified flange and joint standard." },
      { title: "Production process", description: "Map each operation from blank sheet through closing and assembly." },
      { title: "Automation level", description: "Balance output, labor, floor space and changeover needs." },
    ],
    accessories: [
      { title: "Lock Forming Rolls", description: "Roll sets selected for the required seam profile and material." },
      { title: "Flange Tooling", description: "Forming tooling matched to the specified flange system." },
      { title: "Duct Forming Components", description: "Compatible tooling and wear components for the selected machines." },
    ],
    faqs: [
      { question: "Which duct information is needed to plan a production line?", answer: "Share material, thickness range, duct dimensions, flange and seam standards, required fittings, output targets and available floor space." },
      { question: "Can standalone machines be combined later?", answer: "A staged layout can be evaluated when machine interfaces, material flow and future automation requirements are defined from the beginning." },
      { question: "How is the automation level selected?", answer: "Compare real output targets, changeover frequency, labor plan, floor space and downstream assembly. The most automated option is not automatically the best fit." },
    ],
  },
  "round-duct-production": {
    overviewTitle: "What Is Round Duct Production Equipment?",
    definition: "Round duct machinery forms circular and spiral ventilation components from sheet or strip. Equipment is selected around diameter range, material, joint method and production volume.",
    principle: "Dedicated rollers, forming heads and cutting systems create cylindrical duct, elbows, beads and flange components according to the selected round-duct process.",
    applications: [
      { title: "Spiral Duct Production", description: "Continuous forming of compatible strip into round ventilation duct." },
      { title: "HVAC Installation", description: "Preparing circular duct and fittings for building-services projects." },
      { title: "Industrial Ventilation", description: "Producing round airflow components for extraction and exhaust systems." },
      { title: "Dust Collection", description: "Fabricating compatible circular ductwork for material-handling air systems." },
    ],
    factors: [
      { title: "Duct diameter", description: "Define the minimum and maximum finished diameter." },
      { title: "Material thickness", description: "Confirm the material and thickness range for each process." },
      { title: "Processing method", description: "Choose spiral forming, rolling, elbow forming, beading or flange-ring operations." },
      { title: "Production efficiency", description: "Match machine configuration to output, changeover and labor requirements." },
      { title: "Joint standard", description: "Confirm the seam and connection method used in downstream installation." },
    ],
    accessories: [
      { title: "Forming Tooling", description: "Tooling configured for the chosen round-duct process and dimensions." },
      { title: "Rollers", description: "Roll sets matched to material, diameter and forming profile." },
      { title: "Cutting Components", description: "Compatible cutting components for the selected production method." },
    ],
    faqs: [
      { question: "Which dimensions are needed for round-duct machine selection?", answer: "Provide diameter range, material, thickness, duct length, seam method and the fittings or secondary operations required." },
      { question: "Do spiral duct and rolled duct use the same process?", answer: "They use different forming workflows. Selection depends on the duct standard, material input, diameter range and production plan." },
      { question: "Can multiple round-duct machines form one production cell?", answer: "Yes, compatible processes can be planned together when material flow, operator access and the required fittings are defined." },
    ],
  },
  shredders: {
    overviewTitle: "What Is an Industrial Shredder?",
    definition: "An industrial shredder reduces material size for recycling, recovery or downstream processing. The material, feed condition, target output and required throughput determine the cutter and drive configuration.",
    principle: "Rotating cutters draw material into the cutting chamber and reduce it under controlled torque. Hopper, rotor, cutters, screen and downstream separation must be planned as one process.",
    applications: [
      { title: "Production Waste", description: "Reducing suitable manufacturing offcuts for handling or recovery." },
      { title: "Material Recycling", description: "Preparing compatible material for sorting and downstream processing." },
      { title: "Scrap Recovery", description: "Reducing bulky feed into a manageable and processable form." },
      { title: "Integrated Recycling Lines", description: "Connecting feeding, shredding, screening and separation processes." },
    ],
    factors: [
      { title: "Material type", description: "Define composition, hardness, contamination and variability." },
      { title: "Feed size", description: "Confirm the largest dimensions and the way material enters the hopper." },
      { title: "Required capacity", description: "Use a realistic hourly and daily production target." },
      { title: "Output size", description: "Define the downstream process and acceptable particle range." },
      { title: "Cutter configuration", description: "Select rotor, cutter and screen arrangements through engineering review." },
    ],
    accessories: [
      { title: "Shredder Blades", description: "Cutter geometry and material selected for the confirmed feedstock." },
      { title: "Cutter Shafts", description: "Shaft configuration matched to material behavior and drive system." },
      { title: "Screens", description: "Screen options used where a controlled discharge size is required." },
    ],
    faqs: [
      { question: "What sample information is needed for shredder selection?", answer: "Provide material composition, photos or samples, maximum feed dimensions, contamination, required throughput and the downstream output requirement." },
      { question: "How is discharge size controlled?", answer: "Output depends on cutter geometry, screen configuration, material behavior and operating conditions. Final expectations should be confirmed with representative material." },
      { question: "Can conveyors and separators be integrated?", answer: "Feeding, conveying, screening and separation can be evaluated as a coordinated line when the full material process is defined." },
    ],
  },
};

const genericProfile: Profile = {
  overviewTitle: "Understanding This Machine Category",
  definition: "This equipment category supports industrial metal-processing requirements configured around the actual material, workpiece and production objective.",
  principle: "Machine structure, drive, controls, tooling and material handling must be evaluated together against the production process.",
  applications: [{ title: "Industrial Manufacturing", description: "Equipment configured around verified application requirements." }],
  factors: [{ title: "Production requirement", description: "Share material, dimensions, process and expected output for engineering review." }],
  accessories: [{ title: "Application Tooling", description: "Compatible tooling selected after the production process is confirmed." }],
  faqs: [{ question: "What information should I provide?", answer: "Share material, dimensions, process drawings, production target and working conditions so a suitable configuration can be reviewed." }],
};

function node(type: PageNode["type"], id: string, content: Record<string, unknown>, style: PageNode["style"] = {}): PageNode {
  return { id, type, placement: "REPLACE_LEGACY", content, style } as PageNode;
}

const shearingProductDefinitions = [
  {
    slug: "hydraulic-guillotine-shear",
    model: "QC11K",
    name: "Hydraulic Guillotine Shearing Machine",
    positioning: "Heavy-Duty Plate Cutting",
    description: "Developed for demanding sheet and plate processing, the hydraulic guillotine shearing machine combines a rigid machine frame with guided blade movement and hydraulic cutting force. It provides a dependable solution for industrial manufacturers requiring stable and consistent plate cutting.",
    image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-transparent.webp",
    rangeImage: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-hero.webp",
    alt: "ZYRON hydraulic guillotine shearing machine for industrial metal plate cutting",
    rangeAlt: "ZYRON hydraulic guillotine shearing machine for precision sheet metal cutting",
    detailsLabel: "View Guillotine Shear",
    highlights: ["Rigid Welded Machine Frame", "Guided Guillotine Cutting", "Industrial Plate Processing"],
  },
  {
    slug: "hydraulic-swing-beam-shear",
    model: "QC12Y",
    name: "Hydraulic Swing Beam Shearing Machine",
    positioning: "Reliable Hydraulic Cutting",
    description: "The hydraulic swing beam shearing machine provides reliable straight-line cutting for general sheet metal fabrication. Its arc-motion cutting beam, hydraulic drive and adjustable blade clearance support stable production across compatible material thicknesses.",
    image: "/_optimized/products/shearing/hydraulic-swing-beam-shearing-machine-transparent.webp",
    rangeImage: "/_optimized/products/shearing/product-range/hydraulic-swing-beam-shearing-machine.webp",
    alt: "ZYRON hydraulic swing beam shearing machine for sheet metal fabrication",
    detailsLabel: "View Swing Beam Shear",
    highlights: ["Hydraulic Drive System", "Swing-Beam Cutting Structure", "Adjustable Blade Clearance"],
  },
  {
    slug: "energy-saving-electric-shearing-machine",
    model: "Q11G",
    name: "Energy-Saving Electric Shearing Machine",
    positioning: "Energy-Efficient Electric Cutting",
    description: "Engineered for regular sheet metal production, the energy-saving electric shearing machine combines a mechanical electric drive with practical operating efficiency. Its drive system avoids unnecessary power consumption when the machine is not performing a cutting cycle.",
    image: "/_optimized/products/shearing/energy-saving-electric-shearing-machine-transparent.webp",
    rangeImage: "/_optimized/products/shearing/product-range/energy-saving-electric-shearing-machine.webp",
    alt: "ZYRON energy-saving electric shearing machine for daily sheet metal cutting",
    detailsLabel: "View Energy-Saving Shear",
    highlights: ["Energy-Conscious Operation", "Low-Noise Mechanical Drive", "Reliable Daily Sheet Cutting"],
  },
  {
    slug: "compact-electric-shearing-machine",
    model: "Q11G",
    name: "Small Electric Shearing Machine",
    positioning: "Compact Powered Cutting",
    description: "Compact and efficient, the small electric shearing machine is designed for workshops requiring convenient powered cutting of thin metal sheets. Its compact structure makes it suitable for small factories, repair facilities and light sheet metal production.",
    image: "/_optimized/products/shearing/small-electric-shearing-machine-transparent.webp",
    rangeImage: "/_optimized/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.webp",
    alt: "ZYRON small electric sheet metal shearing machine for compact workshops",
    detailsLabel: "View Small Electric Shear",
    highlights: ["Compact Machine Design", "Electric Mechanical Drive", "Flexible Small-Batch Production"],
  },
  {
    slug: "foot-shear",
    model: "Q11",
    name: "Foot Shearing Machine",
    positioning: "Manual Sheet Metal Cutting",
    description: "Designed for light-gauge sheet metal cutting, the foot-operated shearing machine provides a simple and practical solution for workshops requiring manual operation without electrical power.",
    image: "/_optimized/products/shearing/foot-operated-shearing-machine-transparent.webp",
    rangeImage: "/_optimized/products/shearing/product-range/foot-operated-sheet-metal-shear.webp",
    alt: "ZYRON foot-operated sheet metal shear for manual cutting",
    detailsLabel: "View Foot Shear",
    highlights: ["Manual Foot-Pedal Operation", "Simple Mechanical Structure", "Suitable for Light Sheet Processing"],
  },
] as const;

function createShearingCategoryPageDocument(category: CategoryPageCategory, products: CategoryPageProduct[]): PageDocument {
  const productsBySlug = new Map(products.map((product) => [product.slug, product]));
  const manualItems = shearingProductDefinitions.map((definition) => {
    const product = productsBySlug.get(definition.slug);
    return {
      id: product?.id ?? `shearing-${definition.slug}`,
      productId: product?.id ?? "",
      model: definition.model,
      label: definition.positioning,
      name: definition.name,
      subtitle: definition.positioning,
      description: definition.description,
      image: definition.rangeImage,
      imageAlt: "rangeAlt" in definition ? definition.rangeAlt : definition.alt,
      videoUrl: "",
      highlights: [...definition.highlights],
      href: `/products/${definition.slug}`,
      detailsLabel: definition.detailsLabel,
    };
  });
  const comparisonProducts = [...shearingProductDefinitions].reverse().map((definition) => ({
    id: `compare-${definition.slug}`,
    name: definition.name,
    image: definition.image,
    imageAlt: definition.alt,
    href: `/products/${definition.slug}`,
  }));

  const nodes: PageNode[] = [
    node("CATEGORY_HERO", "category-hero", {
      enabled: true, anchorId: "hero", navigationLabel: "Hero", showInNavigation: false,
      layout: "MACHINE_SHOWCASE",
      categoryLabel: "SHEET METAL CUTTING SOLUTIONS",
      title: "Industrial Shearing Machines",
      highlight: "for Accurate Sheet Metal Cutting",
      description: "From foot-operated shears and compact electric machines to advanced hydraulic swing-beam and guillotine systems, ZYRON provides practical sheet metal cutting solutions for different production requirements.",
      secondaryDescription: "Designed around material thickness, cutting length, production volume and operational needs, our shearing machines help manufacturers achieve clean, consistent and reliable cutting performance.",
      tags: ["Manual", "Electric", "Hydraulic"],
      emphasis: "Five Machine Types. One Complete Shearing Range.",
      image: "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-hero.webp",
      imageAlt: "ZYRON hydraulic guillotine shearing machine for accurate sheet metal cutting",
      backgroundImage: "", videoUrl: "",
      primaryLabel: "EXPLORE OUR MACHINES", primaryHref: "#product-range",
      secondaryLabel: "TALK TO AN ENGINEER", secondaryHref: "/contact?category=shearing-machines",
      stats: [],
    }, { backgroundColor: "#20252B", textColor: "#FFFFFF", minHeight: 720, paddingY: 76 }),
    node("CATEGORY_STICKY_NAV", "category-sticky-navigation", {
      enabled: true, anchorId: "section-navigation", navigationLabel: "Navigation", showInNavigation: false,
      stickyOffset: 72, quoteLabel: "",
    }, { backgroundColor: "#FFFFFF" }),
    node("CATEGORY_OVERVIEW", "category-overview", {
      enabled: true, anchorId: "overview", navigationLabel: "Overview", showInNavigation: true,
      ...SHEARING_OVERVIEW_DESIGN_CONTENT,
    }, { backgroundColor: "#F3F5F6", paddingY: 104 }),
    node("CATEGORY_PRODUCT_SERIES", "category-product-series", {
      enabled: true, anchorId: "product-range", navigationLabel: "Product Range", showInNavigation: true,
      eyebrow: "PRODUCT RANGE", title: "Five Machine Types.", highlight: "One Complete Shearing Range.",
      description: "Explore manual, electric and hydraulic sheet metal shearing solutions for different production requirements.",
      sourceMode: "MANUAL", manualItems, quoteLabel: "Request a Quote", detailsLabel: "View Machine", layout: "STACKED_GLASS",
    }, { backgroundColor: "#20252B", textColor: "#FFFFFF", paddingY: 104 }),
    node("CATEGORY_COMPARISON", "category-comparison", {
      enabled: true, anchorId: "machine-comparison", navigationLabel: "Machine Comparison", showInNavigation: true,
      eyebrow: "MACHINE COMPARISON", title: "Find the Right Shearing Technology for Your Production.",
      description: "Compare our five shearing machine types, from manual foot-operated shears to electric and hydraulic shears, to identify the most suitable metal shearing equipment for your production requirements.",
      products: comparisonProducts,
      ...SHEARING_COMPARISON_DESIGN_CONTENT,
      ctaTitle: "Not sure which machine fits your application?",
      ctaDescription: "Compare your material, required cutting thickness, working width and production volume with our engineering team.",
      ctaLabel: "GET MACHINE RECOMMENDATION", ctaHref: "#machine-selector",
    }, { backgroundColor: "#FFFFFF", paddingY: 104 }),
    node("CATEGORY_SHEARING_SELECTOR", "category-shearing-selector", {
      ...DEFAULT_SHEARING_SELECTOR_CONTENT,
      navigationLabel: "Smart Machine Selector",
    }, { backgroundColor: "#EEF1F3", paddingY: 0 }),
    createShearingCoreComponentsNode(),
    createShearingFaqNode(),
    node("CATEGORY_ADVANTAGES", "category-advantages", {
      enabled: true, anchorId: "engineering", navigationLabel: "Engineering & Core Technical Advantages", showInNavigation: true,
      eyebrow: "ENGINEERING", title: "Engineered for Consistent Cutting Performance.",
      description: "Stable shearing performance depends on machine structure, blade condition, material holding and positioning configuration. Explore the engineering elements that contribute to reliable sheet metal cutting across different machine types.",
      layout: "ENGINEERING_GRID",
      disclaimer: "Feature availability and configurations vary by machine type and model. Please confirm the actual equipment specifications with ZYRON before ordering.",
      items: [
        { id: "rigid-welded-frame", icon: "quality", title: "Rigid Welded Frame", subtitle: "Structural Stability", description: "A robust welded steel structure provides the foundation for stable machine operation and consistent cutting performance. Proper structural design helps maintain frame rigidity under working loads.", image: "/_optimized/products/shearing/small-electric/details/welded-steel-plate-construction-clean.webp", imageAlt: "Welded steel plate construction of a ZYRON shearing machine", points: [] },
        { id: "precision-blade-system", icon: "engineering", title: "Precision Blade System", subtitle: "Controlled Cutting", description: "Carefully selected cutting blades and appropriate blade clearance support clean cutting results and reliable tool life. Proper blade adjustment according to material type and thickness is essential for consistent sheet metal cutting.", image: "/_optimized/products/shearing/small-electric/details/high-alloy-tool-steel-blade-clean.webp", imageAlt: "Cutting blade system of a ZYRON shearing machine", points: [] },
        { id: "reliable-holding-system", icon: "quality", title: "Reliable Holding System", subtitle: "Material Control", description: "Where fitted, the hold-down system secures sheet material during the cutting process, helping reduce material movement and maintain stable positioning throughout the cutting cycle.", image: "/_optimized/products/shearing/small-electric/details/polyurethane-hold-down-system-clean.webp", imageAlt: "Material hold-down system on a ZYRON shearing machine", points: [] },
        { id: "accurate-backgauge-positioning", icon: "engineering", title: "Accurate Backgauge Positioning", subtitle: "Repeatable Positioning", description: "Manual, motorized or NC/CNC backgauge configurations support repeatable positioning for different production requirements, helping operators achieve consistent cutting dimensions.", image: "/_optimized/products/shearing/small-electric/details/manual-backgauge-clean.webp", imageAlt: "Backgauge positioning system on a ZYRON shearing machine", points: [] },
      ],
    }, { backgroundColor: "#20252B", textColor: "#FFFFFF", paddingY: 104 }),
    node("CATEGORY_APPLICATIONS", "category-applications", {
      enabled: true, anchorId: "industry-applications", navigationLabel: "Industry Applications", showInNavigation: true,
      eyebrow: "INDUSTRY APPLICATIONS", title: "Precision Cutting Across Multiple Industries.",
      description: "ZYRON shearing machines support a wide range of sheet metal fabrication applications, from HVAC ductwork and electrical enclosures to commercial kitchen equipment, construction and general machinery manufacturing. Explore how reliable metal sheet cutting supports different production processes and industrial applications.",
      layout: "PHOTO_GRID", exploreLabel: "View Application",
      items: [
        { id: "sheet-metal-fabrication", title: "Sheet Metal Fabrication", description: "Preparing sheet blanks for bending, welding and assembly.", image: "/_optimized/products/shearing/small-electric/industries/sheet-metal-fabrication-and-machinery-manufacturing.webp", imageAlt: "Sheet metal blanks prepared for industrial fabrication and further processing", icon: "", href: "" },
        { id: "hvac-ventilation", title: "HVAC & Ventilation", description: "Cutting galvanized sheets for duct manufacturing.", image: "/_optimized/products/shearing/small-electric/industries/hvac-and-ventilation-systems.webp", imageAlt: "Galvanized sheet metal components used in HVAC duct manufacturing", icon: "", href: "" },
        { id: "electrical-enclosures", title: "Electrical Enclosures", description: "Producing cabinet panels, covers and housing components.", image: "/_optimized/products/shearing/small-electric/industries/electrical-and-power-distribution-equipment-manufacturing.webp", imageAlt: "Sheet metal electrical enclosures and control cabinet housings", icon: "", href: "" },
        { id: "commercial-kitchen", title: "Commercial Kitchen Equipment", description: "Preparing stainless steel sheets for cabinets and worktops.", image: "/_optimized/products/shearing/small-electric/industries/commercial-kitchen-and-foodservice-equipment-manufacturing.webp", imageAlt: "Stainless steel sheets and fabricated components for commercial kitchen equipment", icon: "", href: "" },
        { id: "construction-roofing", title: "Construction & Roofing", description: "Cutting metal sheets for roofing and architectural applications.", image: "/_optimized/products/shearing/small-electric/industries/metal-building-envelopes-and-architectural-finishes.webp", imageAlt: "Metal roofing sheets and architectural sheet metal components", icon: "", href: "" },
        { id: "machinery-manufacturing", title: "Machinery Manufacturing", description: "Preparing sheet metal covers, guards and structural components.", image: "/_optimized/products/shearing/small-electric/industries/industrial-equipment-repair-and-retrofitting.webp", imageAlt: "Sheet metal machine housings guards and structural components for machinery manufacturing", icon: "", href: "" },
      ],
    }, { backgroundColor: "#F3F5F6", paddingY: 104 }),
    createShearingInquiryNode(),
    node("CATEGORY_SELECTION_GUIDE", "category-selection-guide", {
      enabled: true, anchorId: "selection-guide", navigationLabel: "Selection Guide", showInNavigation: true,
      eyebrow: "SELECTION GUIDE", title: "How to Choose the Right Shearing Machine.", description: "",
      introParagraphs: [
        "Choosing the right sheet metal shearing machine starts with understanding your actual production requirements.",
        "Material strength, maximum cutting thickness, working length, production frequency and positioning accuracy all influence the final machine configuration.",
        "Our engineering team evaluates these factors to help you identify a suitable shearing machine for your workshop or manufacturing facility.",
      ],
      layout: "FACTOR_GRID", namingTitle: "", namingDescription: "", tips: [],
      factors: [
        { id: "material-type", title: "Material Type", question: "What material do you need to cut?", description: "", value: "", icon: "layers", options: ["Mild Steel", "Stainless Steel", "Galvanized Steel", "Aluminum", "Copper"] },
        { id: "cutting-thickness", title: "Cutting Thickness", question: "What is your maximum material thickness?", description: "Confirm the actual material grade and tensile strength. Material strength and thickness both affect the required cutting capacity.", value: "", icon: "thickness", options: [] },
        { id: "cutting-length", title: "Cutting Length", question: "What is the maximum sheet width you need to process?", description: "Specify the maximum working width required for your production.", value: "", icon: "ruler", options: [] },
        { id: "production-volume", title: "Production Volume", question: "What is your typical production volume?", description: "", value: "", icon: "volume", options: ["Occasional Cutting", "Daily Production", "High-Volume Production"] },
        { id: "positioning-accuracy", title: "Positioning Accuracy", question: "What kind of backgauge do you need?", description: "Choose a positioning configuration according to your production requirements and dimensional consistency needs.", value: "", icon: "target", options: ["Manual", "Motorized", "NC", "CNC"] },
        { id: "machine-configuration", title: "Machine Configuration", question: "What configuration best fits your production?", description: "Drive system, cutting structure, feeding and support options.", value: "", icon: "settings", options: ["Drive System", "Cutting Structure", "Feeding Options", "Support Options"] },
      ],
      comparison: { headers: ["Selection factor"], rows: [] }, documentLinks: [],
      ctaTitle: "Consult Our Engineers",
      ctaDescription: "Get professional advice and a tailored shearing machine recommendation for your application.",
      ctaLabel: "CONSULT OUR ENGINEERS", ctaHref: "/contact?category=shearing-machines",
    }, { backgroundColor: "#F3F5F6", paddingY: 104 }),
  ];

  return {
    schemaVersion: 1,
    renderMode: "REPLACE_LEGACY",
    nodes: nodes.filter((item) => ![
      "CATEGORY_ADVANTAGES",
      "CATEGORY_SELECTION_GUIDE",
    ].includes(item.type)),
  };
}

export function createDefaultCategoryPageDocument(
  category: CategoryPageCategory,
  products: CategoryPageProduct[],
): PageDocument {
  if (category.slug === "shearing-machines") return createShearingCategoryPageDocument(category, products);
  const profile = profiles[category.slug] ?? genericProfile;
  const description = category.description || category.summary || profile.definition;
  const manualItems = products.map((product) => ({
    id: product.id,
    productId: product.id,
    model: "",
    label: category.capability,
    name: product.name,
    subtitle: category.name,
    description: product.summary,
    image: product.image,
    imageAlt: `${product.name} by ZYRON`,
    videoUrl: "",
    highlights: [],
    href: productPublicPath(product.slug),
    detailsLabel: `View ${product.name}`,
  }));
  const comparisonItems = products.slice(0, 7);
  const comparisonColumns = comparisonItems.length
    ? comparisonItems
    : [{ id: `${category.slug}-placeholder`, slug: "", name: category.name, summary: description, image: category.heroImage }];
  const comparisonProducts = comparisonColumns.map((product) => ({
    id: `compare-${product.id}`,
    name: product.name,
    image: product.image,
    imageAlt: `${product.name} by ZYRON`,
    href: product.slug ? productPublicPath(product.slug) : "#get-a-quote",
  }));
  const comparisonHeaders = ["COMPARISON ITEM", ...comparisonColumns.map((product) => product.name)];
  const comparisonValue = (value: string) => value.length > 237 ? `${value.slice(0, 237)}...` : value;
  const comparisonRows = [
    ["Product Positioning", ...comparisonColumns.map(() => category.capability)],
    ["Typical Application", ...comparisonColumns.map((product) => comparisonValue(product.summary || description))],
    ["Selection Basis", ...comparisonColumns.map(() => "Material, dimensions, process and production target")],
    ["Configuration", ...comparisonColumns.map(() => "Configured to the confirmed application")],
    ["Engineering Support", ...comparisonColumns.map(() => "Available from ZYRON")],
  ];
  const firstAccessory = profile.accessories[0] ?? genericProfile.accessories[0];
  const productRangeContent = category.slug === "laser-cutting-machines"
    ? createLaserProductRangeContent(manualItems)
    : {
        enabled: true, anchorId: "product-range", navigationLabel: "Product Range", showInNavigation: true,
        eyebrow: "PRODUCT RANGE", title: `${products.length || "Complete"} Machine Types.`, highlight: `One Complete ${category.name} Range.`,
        description: `Explore ZYRON ${category.name.toLowerCase()} for different production requirements.`,
        sourceMode: "MANUAL" as const, manualItems, quoteLabel: "Request a Quote", detailsLabel: "View Machine", layout: "STACKED_GLASS" as const,
      };
  const comparisonContent = category.slug === "laser-cutting-machines"
    ? createLaserComparisonContent(comparisonProducts)
    : {
        enabled: true, anchorId: "machine-comparison", navigationLabel: "Machine Comparison", showInNavigation: true,
        eyebrow: "MACHINE COMPARISON", title: `Find the Right ${category.name} for Your Production.`,
        description: `Compare the available ${category.name.toLowerCase()} and identify the most suitable equipment for your production requirements.`,
        layout: "SHEARING_MATRIX" as const, products: comparisonProducts,
        comparison: { headers: comparisonHeaders, rows: comparisonRows },
        comparisonTables: [],
        disclaimer: "Selection depends on material, processing dimensions, accuracy and production demand.", secondaryDisclaimer: "",
        ctaTitle: "Not sure which machine fits your application?",
        ctaDescription: "Share your material, dimensions and production requirements with our engineering team.",
        ctaLabel: "GET MACHINE RECOMMENDATION", ctaHref: "#machine-selector",
      };

  const nodes: PageNode[] = [
    node("CATEGORY_HERO", "category-hero", {
      enabled: true, anchorId: "hero", navigationLabel: "Hero", showInNavigation: false,
      layout: "MACHINE_SHOWCASE",
      categoryLabel: `${category.capability} SOLUTIONS`.toUpperCase(),
      title: category.name,
      highlight: `for ${category.capability}`,
      description,
      secondaryDescription: profile.definition,
      tags: ["Industrial", "Configurable", "Production Ready"],
      emphasis: `Complete ${category.name} Range.`,
      image: category.heroImage, imageAlt: `${category.name} by ZYRON`, backgroundImage: "", videoUrl: "",
      primaryLabel: "EXPLORE OUR MACHINES", primaryHref: "#product-range",
      secondaryLabel: "TALK TO AN ENGINEER", secondaryHref: `/contact?category=${category.slug}`,
      stats: [],
    }, { backgroundColor: "#20252B", textColor: "#FFFFFF", minHeight: 720, paddingY: 76 }),
    node("CATEGORY_STICKY_NAV", "category-sticky-navigation", {
      enabled: true, anchorId: "section-navigation", navigationLabel: "Navigation", showInNavigation: false,
      stickyOffset: 72, quoteLabel: "",
    }, { backgroundColor: "#FFFFFF" }),
    node("CATEGORY_OVERVIEW", "category-overview", {
      enabled: true, anchorId: "overview", navigationLabel: "Overview", showInNavigation: true,
      eyebrow: `${category.name} OVERVIEW`.toUpperCase(), title: profile.overviewTitle, description,
      definition: profile.definition, workingPrinciple: profile.principle,
      advantages: [], applications: profile.applications.map((item) => item.title), facts: [],
      image: category.heroImage, imageAlt: `${category.name} overview`, imageCaption: "",
      paragraphs: [profile.definition, profile.principle],
      applicationCards: [], principleImage: "", principleImageAlt: "",
      layout: "SHEARING_DIAGRAM", diagramPosition: "TOP", diagramAnnotations: [],
      ...(category.slug === "bending-machines" ? BENDING_OVERVIEW_DIAGRAM_CONTENT : {}),
      ...(category.slug === "laser-cutting-machines" ? LASER_OVERVIEW_DIAGRAM_CONTENT : {}),
    }, { backgroundColor: "#F3F5F6", paddingY: 104 }),
    node("CATEGORY_PRODUCT_SERIES", "category-product-series", productRangeContent, {
      backgroundColor: "#20252B",
      textColor: "#FFFFFF",
      paddingY: 104,
    }),
    node("CATEGORY_COMPARISON", "category-comparison", comparisonContent, { backgroundColor: "#FFFFFF", paddingY: 104 }),
    node("CATEGORY_SHEARING_SELECTOR", "category-shearing-selector", {
      ...(category.slug === "bending-machines"
        ? BENDING_TONNAGE_CALCULATOR_CONTENT
        : category.slug === "laser-cutting-machines"
          ? DEFAULT_LASER_POWER_SELECTOR_CONTENT
          : DEFAULT_SHEARING_SELECTOR_CONTENT),
      navigationLabel: category.slug === "bending-machines"
        ? BENDING_TONNAGE_CALCULATOR_CONTENT.navigationLabel
        : category.slug === "laser-cutting-machines"
          ? DEFAULT_LASER_POWER_SELECTOR_CONTENT.navigationLabel
          : "Smart Machine Selector",
      ...(category.slug === "bending-machines" || category.slug === "laser-cutting-machines" ? {} : {
        title: `Find the Right ${category.name} for Your Production`,
        description: `Match your production requirements with a suitable ${category.name.toLowerCase()} configuration.`,
      }),
      quoteHref: `/contact?category=${category.slug}`,
      noMatchCtaHref: `/contact?category=${category.slug}`,
    }, { backgroundColor: "#EEF1F3", paddingY: 0 }),
    node("CATEGORY_CORE_COMPONENT_SHOWCASE", "category-core-components", {
      enabled: true, anchorId: "core-components", navigationLabel: "Core Components", showInNavigation: true,
      moduleNumber: "01", eyebrow: "CORE COMPONENTS", titleLineOne: "Engineered", titleLineTwo: firstAccessory.title,
      subtitle: "Designed for Reliable Industrial Production.", description: firstAccessory.description,
      image: category.heroImage, imageAlt: `${firstAccessory.title} for ${category.name}`,
      points: [
        { id: "engineering", title: "Engineered", description: "Application Focused" },
        { id: "precision", title: "Precision", description: "Controlled Process" },
        { id: "reliability", title: "Reliable", description: "Production Ready" },
        { id: "support", title: "Supported", description: "ZYRON Engineering" },
      ],
      backgroundColor: "#F2F3F5", titleColor: "#22262B", accentColor: "#80C900",
    }, { backgroundColor: "#F2F3F5", paddingY: 0 }),
    node("CATEGORY_FAQ", "category-faq", {
      ...(category.slug === "bending-machines"
        ? createBendingFaqContent()
        : category.slug === "laser-cutting-machines"
          ? createLaserFaqContent()
          : {
            enabled: true, anchorId: "faq", navigationLabel: "FAQ", showInNavigation: true,
            eyebrow: "KNOWLEDGE CENTER / FAQ", title: `${category.name} FAQs`, subtitle: "Engineering Knowledge. Informed Decisions.",
            description: `Common questions about selecting and applying ${category.name.toLowerCase()}.`,
            searchPlaceholder: "Search technical questions...", defaultOpenItem: "faq-1",
            expandLabel: "Expand All", collapseLabel: "Collapse All", noResultsLabel: "No matching questions found.",
            resultSingularLabel: "question", resultPluralLabel: "questions",
            categories: [{
              id: "general", order: 1, title: "General Questions", enabled: true,
              items: profile.faqs.map((item, index) => ({
                id: `faq-${index + 1}`, order: index + 1, ...item, keywords: [], enabled: true,
                internalNote: "", relatedLabel: "", relatedHref: "",
              })),
            }],
            cta: {
              heading: "Need a more specific answer?",
              description: "Discuss your production requirements with our engineering team.",
              primaryLabel: "Ask Our Engineers", primaryHref: "#get-a-quote",
              secondaryLabel: "Explore Products", secondaryHref: "#product-range",
            },
          }),
    }, { backgroundColor: "#F5F6F7", paddingY: 104 }),
    node("CATEGORY_APPLICATIONS", "category-applications", {
      enabled: true, anchorId: "industry-applications", navigationLabel: "Industry Applications", showInNavigation: true,
      eyebrow: "INDUSTRY APPLICATIONS", title: "Production Solutions Across Multiple Industries.",
      description: `Explore production environments where ZYRON ${category.name.toLowerCase()} support industrial manufacturing.`,
      layout: "PHOTO_GRID", exploreLabel: "View Application",
      items: profile.applications.map((item, index) => ({
        id: `application-${index + 1}`, ...item, image: category.heroImage,
        imageAlt: `${item.title} application for ${category.name}`, icon: "", href: "",
      })),
    }, { backgroundColor: "#F3F5F6", paddingY: 104 }),
    node("CATEGORY_INQUIRY", "category-inquiry", {
      enabled: true, anchorId: "get-a-quote", navigationLabel: "Request a Quote", showInNavigation: true,
      eyebrow: "REQUEST A QUOTE", title: `Tell Us About Your ${category.name} Requirements.`,
      description: "Share your material specifications, processing requirements and production goals. Our engineering team will review the application and recommend a suitable machine configuration.",
      services: [
        { id: "service-selection", title: "Machine Selection", description: "Application-based equipment guidance." },
        { id: "service-consultation", title: "Technical Consultation", description: "Review of materials, dimensions and process." },
        { id: "service-configuration", title: "Customized Configuration", description: "Compatible options evaluated around the application." },
        { id: "service-quotation", title: "Detailed Quotation", description: "A clear scope after technical confirmation." },
      ],
      submitLabel: "Request a Quote", successMessage: "Thank you. Our team will review your requirements and reply soon.", fallbackHref: `/contact?category=${category.slug}`,
    }, { backgroundColor: "#202328", textColor: "#FFFFFF", paddingY: 104 }),
  ];

  return { schemaVersion: 1, renderMode: "REPLACE_LEGACY", nodes };
}

export function isKnownCategoryPageSlug(slug: string) {
  return Boolean(profiles[slug]);
}
