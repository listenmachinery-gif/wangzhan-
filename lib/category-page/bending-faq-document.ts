import { categoryFaqContentSchema } from "@/lib/category-page/schemas";
import type { CategoryFaqContent } from "@/lib/category-page/types";
import { pageDocumentSchema, type PageDocument } from "@/lib/page-builder/schema";

export const BENDING_FAQ_NODE_ID = "category-faq";

type FaqSourceItem = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  relatedLabel?: string;
  relatedHref?: string;
};

type FaqSourceCategory = {
  id: string;
  title: string;
  items: FaqSourceItem[];
};

const categories: FaqSourceCategory[] = [
  {
    id: "fundamentals",
    title: "Machine Fundamentals",
    items: [
      {
        id: "bq01",
        question: "What is a press brake machine?",
        answer: "A press brake is a machine used to bend sheet metal and plate by pressing the workpiece between an upper punch and a lower die. Hydraulic and CNC press brakes are available for different bending lengths, material thicknesses and accuracy requirements.",
        keywords: ["press brake", "press brake machine", "hydraulic press brake"],
        relatedLabel: "Explore NC hydraulic press brakes",
        relatedHref: "/products/nc-hydraulic-press-brake",
      },
      {
        id: "bq02",
        question: "How does a CNC press brake work?",
        answer: "A CNC press brake uses a programmable controller to coordinate ram movement, backgauge positioning and other configured functions. Electro-hydraulic servo models use independent Y1/Y2 feedback to control both ends of the ram, helping maintain consistent bending results.",
        keywords: ["CNC press brake", "Y1", "Y2", "backgauge"],
        relatedLabel: "Explore electro-hydraulic servo CNC press brakes",
        relatedHref: "/products/electro-hydraulic-servo-cnc-press-brake",
      },
      {
        id: "bq03",
        question: "What is a sheet metal folding machine?",
        answer: "A sheet metal folding machine forms bends by clamping a metal sheet and rotating a folding beam along the bend line. It is especially effective for suitable thin-sheet parts, straight edges and repeated folds, with manual, pneumatic, electric and hydraulic configurations available.",
        keywords: ["sheet metal folding machine", "folding beam", "hydraulic folding machine"],
        relatedLabel: "Explore hydraulic sheet metal folding machines",
        relatedHref: "/products/hydraulic-sheet-metal-folding-machine",
      },
      {
        id: "bq04",
        question: "What is the difference between a press brake and a sheet metal folding machine?",
        answer: "A press brake forms bends by applying force through a punch and die, providing flexibility for different materials, thicknesses and part geometries. A sheet metal folding machine clamps the workpiece and moves a folding beam to create the bend. The better choice depends on part geometry, working length, thickness and production requirements.",
        keywords: ["folding machine vs press brake", "punch and die", "folding beam"],
      },
      {
        id: "bq05",
        question: "What is the difference between air bending, bottoming and coining?",
        answer: "Air bending uses three-point contact between the punch, sheet and V-die, allowing different angles with suitable tooling and ram control. Bottoming presses the sheet more closely into the die geometry. Coining uses substantially higher force to plastically deform the material at the bend. Each method has different tonnage, tooling and accuracy requirements.",
        keywords: ["air bending", "bottoming", "coining", "V-die"],
      },
    ],
  },
  {
    id: "selection",
    title: "Machine Selection",
    items: [
      {
        id: "bq06",
        question: "What is the difference between an NC and a CNC press brake?",
        answer: "An NC press brake typically controls basic functions such as backgauge positioning and ram travel, depending on its controller. A CNC press brake supports more sophisticated programming, multi-step bending sequences and additional controlled axes, making it suitable for more complex production requirements.",
        keywords: ["NC press brake", "CNC press brake", "controlled axes"],
        relatedLabel: "Explore NC hydraulic press brakes",
        relatedHref: "/products/nc-hydraulic-press-brake",
      },
      {
        id: "bq07",
        question: "What is the difference between a torsion bar CNC press brake and an electro-hydraulic servo CNC press brake?",
        answer: "A torsion bar CNC press brake mechanically synchronizes ram movement through a torsion-bar structure. An electro-hydraulic servo CNC press brake controls the Y1 and Y2 sides independently using feedback and hydraulic regulation. The latter provides greater control flexibility for demanding bending operations.",
        keywords: ["torsion bar CNC press brake", "electro-hydraulic servo CNC press brake", "Y1", "Y2"],
        relatedLabel: "Explore electro-hydraulic servo CNC press brakes",
        relatedHref: "/products/electro-hydraulic-servo-cnc-press-brake",
      },
      {
        id: "bq08",
        question: "How do I choose the right press brake tonnage and bending length?",
        answer: "Start with material grade, tensile strength, maximum thickness, required bend length, V-die opening and forming method. Calculate the required bending force, then verify it against the machine's rated capacity, tooling limits and available working length. A press brake tonnage calculator provides an initial engineering estimate.",
        keywords: ["press brake tonnage calculator", "bending length", "bending force"],
        relatedLabel: "Use the press brake tonnage calculator",
        relatedHref: "#machine-selector",
      },
      {
        id: "bq09",
        question: "What is the difference between manual, pneumatic, electric and hydraulic folding machines?",
        answer: "Manual folding machines use operator force and suit lighter workloads. Pneumatic models use compressed air for assisted functions. Electric folding machines provide motor-driven operation for repeated folding, while hydraulic folding machines use hydraulic force for higher clamping and forming loads. Actual capacity depends on the selected machine.",
        keywords: ["manual folding machine", "electric folding machine", "hydraulic folding machine", "pneumatic folding machine"],
        relatedLabel: "Explore hydraulic sheet metal folding machines",
        relatedHref: "/products/hydraulic-sheet-metal-folding-machine",
      },
      {
        id: "bq10",
        question: "When should I choose a tandem or robotic press brake?",
        answer: "A tandem press brake configuration is considered when workpieces require longer synchronized bending lengths than a single machine can provide. A robotic press brake is useful when repeatable part handling, high production volume or reduced manual handling are priorities. Both require detailed review of part geometry and safety.",
        keywords: ["tandem press brake", "robotic press brake", "automation"],
      },
    ],
  },
  {
    id: "materials-capacity",
    title: "Materials & Bending Capacity",
    items: [
      {
        id: "bq11",
        question: "What materials can a hydraulic press brake bend?",
        answer: "A hydraulic press brake can form suitable grades of mild steel, carbon steel, stainless steel, galvanized steel, aluminum, copper and brass. The permissible thickness and length depend on material strength, bending force, V-die opening, tooling and machine configuration.",
        keywords: ["hydraulic press brake", "mild steel", "stainless steel", "aluminum"],
      },
      {
        id: "bq12",
        question: "How thick can a sheet metal folding machine bend?",
        answer: "The maximum folding thickness depends on the material grade, folding length, clamping force, folding beam capacity and machine design. A rated mild-steel capacity should not be assumed to apply equally to stainless steel or other stronger materials. Confirm capacity for the actual workpiece.",
        keywords: ["sheet metal folding machine", "folding thickness", "clamping force"],
      },
      {
        id: "bq13",
        question: "Can a sheet metal folding machine fold stainless steel and aluminum?",
        answer: "Yes, provided the selected machine has sufficient clamping and folding capacity for the material, thickness and working length. Surface protection, minimum bend radius, springback and material condition should also be considered when processing stainless steel or aluminum.",
        keywords: ["stainless steel", "aluminum", "minimum bend radius", "springback"],
      },
      {
        id: "bq14",
        question: "What determines the minimum bend radius in sheet metal forming?",
        answer: "Minimum bend radius is influenced by material grade, thickness, ductility, grain direction and tooling geometry. On a press brake, punch radius and V-die opening also affect the result. Folding machines have their own beam geometry and clearance constraints. The radius should be verified against material limits and the part drawing.",
        keywords: ["minimum bend radius", "punch radius", "V-die opening", "grain direction"],
      },
      {
        id: "bq15",
        question: "How does V-die opening affect press brake bending force?",
        answer: "For conventional air bending, a wider V-die opening generally reduces the required bending force but increases the resulting inside bend radius and minimum flange requirement. A narrower opening typically requires more force. The final die opening must match the material, thickness, bend geometry and tooling limits.",
        keywords: ["V-die opening", "press brake bending force", "air bending", "minimum flange"],
      },
    ],
  },
  {
    id: "accuracy-quality",
    title: "Bending Accuracy & Quality",
    items: [
      {
        id: "bq16",
        question: "How accurate is a CNC press brake?",
        answer: "CNC press brake accuracy depends on ram positioning, backgauge repeatability, tooling condition, material consistency and compensation settings. Axis positioning accuracy is not the same as finished bend-angle accuracy. Actual results should be evaluated through repeatability tests and measured workpieces.",
        keywords: ["CNC press brake", "bend-angle accuracy", "backgauge repeatability"],
      },
      {
        id: "bq17",
        question: "What is press brake crowning and why is it important?",
        answer: "Press brake crowning compensates for deflection of the ram and bed during bending. Manual or CNC-controlled crowning systems help maintain a more consistent bend angle across long workpieces by correcting the distribution of tooling displacement under load.",
        keywords: ["press brake crowning", "ram deflection", "CNC-controlled crowning"],
      },
      {
        id: "bq18",
        question: "What causes springback during sheet metal bending?",
        answer: "Springback occurs when a bent metal sheet partially recovers its shape after the forming load is removed. The amount depends on material strength, thickness, bend radius and forming method. CNC angle correction, suitable tooling and controlled overbending can help compensate for it.",
        keywords: ["springback", "sheet metal bending", "CNC angle correction", "overbending"],
      },
      {
        id: "bq19",
        question: "How can I improve bending angle consistency?",
        answer: "Use suitable tooling, verify material thickness and strength, maintain accurate backgauge positioning and check machine alignment. For longer parts, correctly configured crowning helps reduce angle variation. Consistent material batches, proper support and repeatable bending programs also improve results.",
        keywords: ["bending angle consistency", "backgauge", "crowning", "machine alignment"],
      },
      {
        id: "bq20",
        question: "Does a CNC sheet metal folding machine provide accurate and repeatable folds?",
        answer: "A CNC sheet metal folding machine can improve repeatability through programmable folding angles, beam movement and configured positioning systems. Finished-part accuracy still depends on material springback, clamping stability, folding length, calibration and the specific machine design.",
        keywords: ["CNC sheet metal folding machine", "repeatable folds", "clamping stability"],
      },
    ],
  },
  {
    id: "tooling-control-maintenance",
    title: "Tooling, Control & Maintenance",
    items: [
      {
        id: "bq21",
        question: "What is press brake tooling?",
        answer: "Press brake tooling consists primarily of upper punches and lower dies used to form sheet metal. Different profiles, radii, angles and die openings are selected according to the workpiece. Proper tooling improves bending consistency, supports complex geometries and helps protect the machine from excessive loading.",
        keywords: ["press brake tooling", "upper punch", "lower die"],
      },
      {
        id: "bq22",
        question: "What is a press brake backgauge?",
        answer: "A press brake backgauge positions the sheet relative to the bending line to establish the required flange dimension. CNC systems can control axes such as X, R, Z1 and Z2, depending on the configuration. Additional controlled axes improve positioning flexibility for complex parts.",
        keywords: ["press brake backgauge", "X axis", "R axis", "Z1", "Z2"],
      },
      {
        id: "bq23",
        question: "What are Y1 and Y2 axes on a CNC hydraulic press brake?",
        answer: "Y1 and Y2 represent the independently controlled positions at the two ends of the ram on an electro-hydraulic CNC press brake. Linear position feedback and hydraulic regulation coordinate their movement to maintain programmed ram position and synchronization during bending.",
        keywords: ["Y1", "Y2", "CNC hydraulic press brake", "linear position feedback"],
      },
      {
        id: "bq24",
        question: "What is the difference between CNC and automatic sheet metal folding machines?",
        answer: "CNC describes programmable numerical control, while automatic describes the level of mechanization in the operating process. A CNC folding machine may automatically control its bending sequence, but sheet loading, positioning or unloading can still require an operator unless separate automation is installed.",
        keywords: ["CNC folding machine", "automatic sheet metal folding machine", "automation"],
      },
      {
        id: "bq25",
        question: "How do you maintain a hydraulic press brake or folding machine?",
        answer: "Routine maintenance includes checking lubrication, hydraulic oil and filters, seals, machine alignment, electrical connections, clamping components and tooling condition. Inspect safety devices and follow the manufacturer's service instructions. Maintenance involving hazardous energy must be performed with proper isolation and support.",
        keywords: ["hydraulic press brake maintenance", "hydraulic oil", "safety devices"],
      },
    ],
  },
  {
    id: "purchasing-production",
    title: "Purchasing & Production",
    items: [
      {
        id: "bq26",
        question: "How much does a CNC press brake cost?",
        answer: "CNC press brake prices depend on tonnage, working length, controller, number of controlled axes, backgauge design, crowning, tooling and automation options. Electro-hydraulic servo, tandem and robotic configurations generally involve additional equipment and integration costs.",
        keywords: ["CNC press brake cost", "tonnage", "controlled axes", "automation"],
      },
      {
        id: "bq27",
        question: "How much does a sheet metal folding machine cost?",
        answer: "Sheet metal folding machine prices vary according to working length, material capacity, drive type, clamping structure, CNC functions and optional equipment. Manual models generally have lower initial costs, while powered and automated configurations require greater investment.",
        keywords: ["sheet metal folding machine cost", "working length", "drive type"],
      },
      {
        id: "bq28",
        question: "Is a press brake or folding machine better for long panels?",
        answer: "A folding machine can be efficient for supported long, thin-sheet edges, especially when surface handling and repeated folds matter. A press brake offers broader tooling-based forming flexibility and can be configured for long workpieces. The selection should be based on the drawing, material, thickness, bend length and handling requirements.",
        keywords: ["folding machine vs press brake", "long panels", "long workpieces"],
      },
      {
        id: "bq29",
        question: "Can press brakes and folding machines be integrated with automation?",
        answer: "Yes. Suitable configurations can incorporate programmable positioning, robotic handling, material feeding or other automation systems. Integration depends on the machine's control capabilities, workpiece geometry, production sequence and required safety measures.",
        keywords: ["press brake automation", "folding machine automation", "robotic handling"],
      },
      {
        id: "bq30",
        question: "What information is needed to request a press brake or sheet metal folding machine quotation?",
        answer: "Provide the material grade, maximum thickness, bending length, required angles, minimum flange dimensions, part drawings, daily production quantity and power supply. Include preferred CNC functions, tooling and automation requirements so ZYRON can evaluate the machine configuration.",
        keywords: ["press brake quotation", "folding machine quotation", "part drawings"],
      },
    ],
  },
];

export function createBendingFaqContent(): CategoryFaqContent {
  return categoryFaqContentSchema.parse({
    enabled: true,
    anchorId: "faq",
    navigationLabel: "FAQ",
    showInNavigation: true,
    eyebrow: "KNOWLEDGE CENTER / FAQ",
    title: "Press Brake & Sheet Metal Folding Machine FAQs",
    subtitle: "Engineering Knowledge. Informed Bending Decisions.",
    description: "Explore expert answers on CNC press brakes, hydraulic bending technology, sheet metal folding machines, tooling, bending capacity and precision control. Compare machine types, understand key technical differences and select the right solution for your forming requirements.",
    searchPlaceholder: "Search technical questions...",
    defaultOpenItem: "bq01",
    expandLabel: "Expand All",
    collapseLabel: "Collapse All",
    noResultsLabel: "No matching questions found.",
    resultSingularLabel: "question",
    resultPluralLabel: "questions",
    categories: categories.map((category, categoryIndex) => ({
      id: category.id,
      order: categoryIndex + 1,
      title: category.title,
      enabled: true,
      items: category.items.map((item, itemIndex) => ({
        id: item.id,
        order: itemIndex + 1,
        question: item.question,
        answer: item.answer,
        keywords: item.keywords,
        enabled: true,
        internalNote: "",
        relatedLabel: item.relatedLabel ?? "",
        relatedHref: item.relatedHref ?? "",
      })),
    })),
    cta: {
      heading: "Need a more specific bending solution?",
      description: "Share your material, thickness, bending length and part drawing with our engineering team.",
      primaryLabel: "Talk to an Engineer",
      primaryHref: "/contact?category=bending-machines",
      secondaryLabel: "Explore Our Machines",
      secondaryHref: "#product-range",
    },
  });
}

/** Replaces only the managed FAQ payload and preserves its position and presentation settings. */
export function applyBendingFaqToDocument(document: PageDocument): PageDocument {
  const faqIndex = document.nodes.findIndex((node) => (
    node.id === BENDING_FAQ_NODE_ID && node.type === "CATEGORY_FAQ"
  ));
  if (faqIndex < 0) {
    throw new Error(`Bending FAQ node ${BENDING_FAQ_NODE_ID} was not found.`);
  }

  const nodes = [...document.nodes];
  nodes[faqIndex] = {
    ...nodes[faqIndex],
    content: createBendingFaqContent(),
  };
  return pageDocumentSchema.parse({ ...document, nodes });
}
