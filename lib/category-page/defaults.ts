import type { PageDocument, PageNode } from "@/lib/page-builder/schema";
import type { CategoryPageCategory, CategoryPageProduct } from "@/lib/category-page/types";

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

export function createDefaultCategoryPageDocument(
  category: CategoryPageCategory,
  products: CategoryPageProduct[],
): PageDocument {
  const profile = profiles[category.slug] ?? genericProfile;
  const description = category.description || category.summary || profile.definition;
  const manualItems = products.map((product) => ({
    id: product.id,
    productId: product.id,
    label: category.capability,
    name: product.name,
    subtitle: category.name,
    description: product.summary,
    image: product.image,
    imageAlt: `${product.name} by ZYRON`,
    videoUrl: "",
    highlights: [],
    href: `/products/${product.slug}`,
  }));
  const advantages = [
    ["manufacturing-quality", "quality", "Manufacturing Quality", "Production-focused build", "Machine structure and component configuration are reviewed against the intended working conditions."],
    ["global-market", "global", "Global Market Experience", "Export project coordination", "Documentation, electrical requirements and shipment planning can be coordinated for the destination market."],
    ["professional-engineering", "engineering", "Professional Engineering", "Application-based review", "The team evaluates material, workpiece, process and production objectives before configuration."],
    ["customized-solutions", "custom", "Customized Solutions", "Configuration flexibility", "Compatible controls, tooling and auxiliary systems can be reviewed around the real production process."],
    ["reliable-delivery", "delivery", "Reliable Delivery", "Coordinated production and shipment", "Order documentation, production status and shipment preparation follow the confirmed project scope."],
    ["technical-support", "support", "Technical & After-Sales Support", "Practical operating support", "Machine documentation, commissioning guidance and parts support are aligned with the supplied configuration."],
  ].map(([id, icon, title, subtitle, body]) => ({
    id, icon, title, subtitle, description: body, image: "", imageAlt: "", points: [],
  }));

  const nodes: PageNode[] = [
    node("CATEGORY_HERO", "category-hero", {
      enabled: true, anchorId: "top", navigationLabel: "Top", showInNavigation: false,
      categoryLabel: `ZYRON ${category.capability}`, title: category.name, highlight: "", description,
      image: category.heroImage, imageAlt: `${category.name} by ZYRON`, backgroundImage: "", videoUrl: "",
      primaryLabel: "Request a Quote", primaryHref: "#get-a-quote", secondaryLabel: "Watch It Run", secondaryHref: "",
      stats: [],
    }, { backgroundColor: "#202328", textColor: "#FFFFFF", minHeight: 680, paddingY: 88 }),
    node("CATEGORY_STICKY_NAV", "category-sticky-navigation", {
      enabled: true, anchorId: "section-navigation", navigationLabel: "Navigation", showInNavigation: false,
      stickyOffset: 64, quoteLabel: "Get a Quote",
    }, { backgroundColor: "#FFFFFF" }),
    node("CATEGORY_OVERVIEW", "category-overview", {
      enabled: true, anchorId: "overview", navigationLabel: "Overview", showInNavigation: true,
      eyebrow: "Machine Overview", title: profile.overviewTitle, description,
      definition: profile.definition, workingPrinciple: profile.principle,
      advantages: [], applications: profile.applications.map((item) => item.title), facts: [],
      image: category.heroImage, imageAlt: `${category.name} overview`, imageCaption: "",
    }, { backgroundColor: "#FFFFFF", paddingY: 96 }),
    node("CATEGORY_PRODUCT_SERIES", "category-product-series", {
      enabled: true, anchorId: "models", navigationLabel: "Models", showInNavigation: true,
      eyebrow: "Our Product Range", title: `${category.name} Solutions`, description: "Explore published ZYRON machines in this category and open the corresponding product page for verified details.",
      sourceMode: "AUTO", manualItems, quoteLabel: "Request a Quote", detailsLabel: "View Details",
    }, { backgroundColor: "#F5F6F7", paddingY: 96 }),
    node("CATEGORY_ADVANTAGES", "category-advantages", {
      enabled: true, anchorId: "why-zyron", navigationLabel: "Why ZYRON", showInNavigation: true,
      eyebrow: "Core Strengths", title: "Why Choose ZYRON", description: "Engineering and project support organized around real production requirements.", items: advantages,
    }, { backgroundColor: "#202328", textColor: "#FFFFFF", paddingY: 96 }),
    node("CATEGORY_APPLICATIONS", "category-applications", {
      enabled: true, anchorId: "industries", navigationLabel: "Industries", showInNavigation: true,
      eyebrow: "Industrial Solutions", title: "Industry Applications", description: "Explore production environments where this equipment category can support the required process.",
      items: profile.applications.map((item, index) => ({ id: `application-${index + 1}`, ...item, image: category.heroImage, imageAlt: `${item.title} application`, icon: "factory", href: "/contact" })),
      exploreLabel: "Explore Solution",
    }, { backgroundColor: "#FFFFFF", paddingY: 96 }),
    node("CATEGORY_SELECTION_GUIDE", "category-selection-guide", {
      enabled: true, anchorId: "selection-guide", navigationLabel: "Selection Guide", showInNavigation: true,
      eyebrow: "Selection Guide", title: `How to Choose ${category.name}`, description: "Use confirmed production information as the basis for technical selection.",
      namingTitle: "Model and configuration guidance", namingDescription: "Model naming and verified specifications can be added after the relevant ZYRON data has been confirmed.",
      factors: profile.factors.map((factor, index) => ({ id: `factor-${index + 1}`, ...factor, value: "" })),
      tips: ["Share drawings and material information for engineering review.", "Do not select a machine from one headline specification alone."],
      comparison: { headers: ["Selection factor", "Requirement"], rows: profile.factors.map((factor) => [factor.title, factor.description]) },
      documentLinks: [],
    }, { backgroundColor: "#F5F6F7", paddingY: 96 }),
    node("CATEGORY_ACCESSORIES", "category-accessories", {
      enabled: true, anchorId: "tooling-accessories", navigationLabel: "Tooling & Accessories", showInNavigation: false,
      eyebrow: "Machine Essentials", title: "Tooling & Accessories", description: "Confirm compatible tooling and auxiliary equipment with the selected machine configuration.",
      items: profile.accessories.map((item, index) => ({ id: `accessory-${index + 1}`, ...item, image: category.heroImage, imageAlt: `${item.title} for ${category.name}`, videoUrl: "", highlights: [], href: "#get-a-quote" })),
      quoteLabel: "Ask About Accessories",
    }, { backgroundColor: "#FFFFFF", paddingY: 96 }),
    node("CATEGORY_GLOBAL_STORIES", "category-global-stories", {
      enabled: true, anchorId: "customers", navigationLabel: "Customers", showInNavigation: true,
      eyebrow: "Global Delivery", title: "Global Success Stories", description: "Published ZYRON delivery records associated with this machine category appear here.",
      sourceMode: "AUTO", manualItems: [], stats: [], tabs: ["SHIPMENTS", "STORIES", "REVIEWS"], showFilters: true, pageSize: 6,
    }, { backgroundColor: "#F5F6F7", paddingY: 96 }),
    node("CATEGORY_FAQ", "category-faq", {
      enabled: true, anchorId: "faq", navigationLabel: "FAQ", showInNavigation: true,
      eyebrow: "Technical FAQ", title: "Frequently Asked Questions", description: `Common questions about selecting and applying ${category.name.toLowerCase()}.`,
      items: profile.faqs.map((item, index) => ({ id: `faq-${index + 1}`, ...item, visible: true })),
      expandLabel: "Expand All", collapseLabel: "Collapse All", askLabel: "Ask Our Engineers", askHref: "#get-a-quote",
    }, { backgroundColor: "#FFFFFF", paddingY: 96 }),
    node("CATEGORY_RESOURCES", "category-resources", {
      enabled: true, anchorId: "knowledge-center", navigationLabel: "Knowledge Center", showInNavigation: false,
      eyebrow: "Knowledge Center", title: "Technical Resources", description: "Review ZYRON product knowledge and contact the engineering team for category-specific documents.",
      sourceMode: "MANUAL",
      items: [
        { id: "resource-selection", type: "GUIDE", title: "Machine Selection Guidance", description: "Prepare the production information needed for an engineering review.", image: category.heroImage, imageAlt: `${category.name} selection guidance`, href: "/news" },
        { id: "resource-operation", type: "ARTICLE", title: "Production Planning Insights", description: "Explore practical articles for planning sheet-metal and industrial production.", image: category.heroImage, imageAlt: `${category.name} production planning`, href: "/news" },
        { id: "resource-documents", type: "MANUAL", title: "Request Technical Documents", description: "Ask for the manuals and technical documents available for a confirmed machine configuration.", image: category.heroImage, imageAlt: `${category.name} technical documents`, href: "/contact" },
      ],
    }, { backgroundColor: "#F5F6F7", paddingY: 96 }),
    node("CATEGORY_INQUIRY", "category-inquiry", {
      enabled: true, anchorId: "get-a-quote", navigationLabel: "Get a Quote", showInNavigation: true,
      eyebrow: "Request a Quote", title: "Let's Find the Right Machine for Your Production.",
      description: "Share your material specifications, processing requirements, and production goals with our team. We will help you identify the right machine configuration for your application.",
      services: [
        { id: "service-selection", title: "Machine Selection", description: "Application-based equipment guidance." },
        { id: "service-consultation", title: "Technical Consultation", description: "Review of materials, dimensions and process." },
        { id: "service-configuration", title: "Customized Configuration", description: "Compatible options evaluated around the application." },
        { id: "service-quotation", title: "Detailed Quotation", description: "A clear scope after technical confirmation." },
      ],
      submitLabel: "Request a Quote", successMessage: "Thank you. Our team will review your requirements and reply soon.", fallbackHref: "/contact",
    }, { backgroundColor: "#202328", textColor: "#FFFFFF", paddingY: 96 }),
  ];

  return { schemaVersion: 1, renderMode: "REPLACE_LEGACY", nodes };
}

export function isKnownCategoryPageSlug(slug: string) {
  return Boolean(profiles[slug]);
}
