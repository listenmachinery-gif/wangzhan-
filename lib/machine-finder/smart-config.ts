import { z } from "zod";

const shortText = z.string().min(1).max(240);

export const smartFinderOptionSchema = z.object({
  id: z.string().min(1).max(120),
  label: shortText,
  icon: z.string().min(1).max(80),
  aliases: z.array(z.string().min(1).max(120)).max(50),
  enabled: z.boolean(),
  position: z.number().int().min(0).max(1_000),
  categoryKeys: z.array(z.string().min(1).max(120)).max(20),
  productIds: z.array(z.string().min(1).max(120)).max(1_000),
  unsupportedProductIds: z.array(z.string().min(1).max(120)).max(1_000),
  status: z.enum(["VERIFIED", "CONDITIONAL", "UNSUPPORTED", "UNVERIFIED"]),
  reason: z.string().max(600),
}).strict();

export const smartFinderDimensionSchema = z.object({
  id: z.string().min(1).max(120),
  key: z.string().min(1).max(120),
  number: z.string().regex(/^0[1-8]$/),
  label: shortText,
  title: shortText,
  description: z.string().max(600),
  icon: z.string().min(1).max(80),
  enabled: z.boolean(),
  position: z.number().int().min(0).max(7),
  selectionMode: z.enum(["SINGLE", "MULTIPLE"]),
  role: z.enum(["RESTRICTION", "PREFERENCE"]),
  options: z.array(smartFinderOptionSchema).min(1).max(20),
}).strict();

export const smartFinderDocumentSchema = z.object({
  version: z.number().int().positive(),
  enabled: z.boolean(),
  content: z.object({
    eyebrow: shortText,
    title: shortText,
    subtitle: z.string().max(600),
    searchPlaceholder: shortText,
    selectedLabel: shortText,
    clearLabel: shortText,
    viewMatchesLabel: shortText,
    matchingTitle: shortText,
    matchingSubtitle: z.string().max(600),
    exploreLabel: shortText,
    showMoreLabel: shortText,
    noResultsTitle: shortText,
    noResultsDescription: z.string().max(600),
  }).strict(),
  dimensions: z.array(smartFinderDimensionSchema).length(8),
}).strict();

export type SmartFinderDocument = z.infer<typeof smartFinderDocumentSchema>;
export type SmartFinderDimension = SmartFinderDocument["dimensions"][number];
export type SmartFinderOption = SmartFinderDimension["options"][number];
export type SmartFinderSelection = Record<string, string[]>;

type OptionSeed = {
  id: string;
  label: string;
  icon: string;
  categoryKeys?: string[];
  aliases?: string[];
  status?: SmartFinderOption["status"];
  reason?: string;
};

function options(seeds: OptionSeed[]): SmartFinderOption[] {
  return seeds.map((seed, position) => ({
    id: seed.id,
    label: seed.label,
    icon: seed.icon,
    aliases: seed.aliases ?? [],
    enabled: true,
    position,
    categoryKeys: seed.categoryKeys ?? [],
    productIds: [],
    unsupportedProductIds: [],
    status: seed.status ?? (seed.categoryKeys?.length ? "VERIFIED" : "UNVERIFIED"),
    reason: seed.reason ?? (seed.categoryKeys?.length ? `Matched by published ${seed.label.toLowerCase()} capability.` : "Engineering confirmation required for this selection."),
  }));
}

const dimensions: SmartFinderDimension[] = [
  {
    id: "machine-type", key: "machine-type", number: "01", label: "Machine Type", title: "Choose a machine category", description: "Select a category to explore matching machines.", icon: "Layers3", enabled: true, position: 0, selectionMode: "SINGLE", role: "RESTRICTION",
    options: options([
      { id: "shearing-machines", label: "Shearing Machines", icon: "PanelTop", categoryKeys: ["shearing"], aliases: ["shear", "guillotine", "剪板机"] },
      { id: "press-brakes", label: "Press Brakes", icon: "FoldVertical", categoryKeys: ["bending"], aliases: ["bending machine", "折弯机"] },
      { id: "laser-cutting-machines", label: "Laser Cutting Machines", icon: "ScanLine", categoryKeys: ["laser-cutting"], aliases: ["fiber laser", "激光切割机"] },
      { id: "plate-rolling-machines", label: "Plate Rolling Machines", icon: "CircleDotDashed", categoryKeys: ["rolling"], aliases: ["roll bending", "卷板机"] },
      { id: "hydraulic-presses", label: "Hydraulic Presses", icon: "GalleryHorizontalEnd", categoryKeys: ["pressing"], aliases: ["press machine", "液压机"] },
      { id: "rectangular-duct-machines", label: "Rectangular Duct Machines", icon: "Box", categoryKeys: ["rectangular-duct"], aliases: ["square duct", "方风管设备"] },
      { id: "round-duct-machines", label: "Round Duct Machines", icon: "Cylinder", categoryKeys: ["round-duct"], aliases: ["spiral duct", "圆风管设备"] },
      { id: "shredding-machines", label: "Shredding Machines", icon: "Combine", categoryKeys: ["shredding"], aliases: ["shredder", "撕碎机"] },
    ]),
  },
  {
    id: "processing-method", key: "processing-method", number: "02", label: "Processing Method", title: "Choose a processing method", description: "Select a processing method to explore matching machines.", icon: "Spline", enabled: true, position: 1, selectionMode: "SINGLE", role: "RESTRICTION",
    options: options([
      { id: "shearing", label: "Shearing", icon: "PanelTop", categoryKeys: ["shearing"] },
      { id: "bending", label: "Bending", icon: "FoldVertical", categoryKeys: ["bending"] },
      { id: "folding", label: "Folding", icon: "PanelsTopLeft", categoryKeys: ["bending"], status: "CONDITIONAL" },
      { id: "laser-cutting", label: "Laser Cutting", icon: "ScanLine", categoryKeys: ["laser-cutting"] },
      { id: "rolling", label: "Rolling", icon: "CircleDotDashed", categoryKeys: ["rolling"] },
      { id: "pressing-forming", label: "Pressing & Forming", icon: "GalleryHorizontalEnd", categoryKeys: ["pressing"] },
      { id: "beading", label: "Beading", icon: "Waves", categoryKeys: ["round-duct"], status: "CONDITIONAL" },
      { id: "seaming-flanging", label: "Seaming & Flanging", icon: "Blend", categoryKeys: ["rectangular-duct", "round-duct"], status: "CONDITIONAL" },
      { id: "shredding", label: "Shredding", icon: "Combine", categoryKeys: ["shredding"] },
    ]),
  },
  {
    id: "material", key: "material", number: "03", label: "Material", title: "Choose a material", description: "Select a material to explore matching machines.", icon: "Layers", enabled: true, position: 2, selectionMode: "SINGLE", role: "RESTRICTION",
    options: options([
      { id: "mild-steel", label: "Mild Steel", icon: "Sheet" }, { id: "stainless-steel", label: "Stainless Steel", icon: "Sheet" },
      { id: "galvanized-steel", label: "Galvanized Steel", icon: "Layers" }, { id: "aluminum", label: "Aluminum", icon: "Sheet" },
      { id: "copper", label: "Copper", icon: "Sheet" }, { id: "brass", label: "Brass", icon: "Sheet" },
      { id: "color-coated-steel", label: "Color-Coated Steel", icon: "GalleryHorizontal" }, { id: "checkered-plate", label: "Checkered Plate", icon: "Grid3X3" },
    ]),
  },
  {
    id: "finished-product", key: "finished-product", number: "04", label: "Finished Product", title: "Choose a finished product", description: "Select a product type to explore matching machines.", icon: "Box", enabled: true, position: 3, selectionMode: "SINGLE", role: "RESTRICTION",
    options: options([
      { id: "bent-metal-parts", label: "Bent Metal Parts", icon: "FoldVertical", categoryKeys: ["bending"] },
      { id: "electrical-cabinets", label: "Electrical Cabinets", icon: "PanelsTopLeft", categoryKeys: ["bending", "laser-cutting"] , status: "CONDITIONAL"},
      { id: "rectangular-ducts", label: "Rectangular Ducts", icon: "Box", categoryKeys: ["rectangular-duct"] },
      { id: "round-ducts", label: "Round Ducts", icon: "Cylinder", categoryKeys: ["round-duct"] },
      { id: "cylinders-tanks", label: "Cylinders & Tanks", icon: "Cylinder", categoryKeys: ["rolling"], status: "CONDITIONAL" },
      { id: "laser-cut-parts", label: "Laser-Cut Parts", icon: "ScanLine", categoryKeys: ["laser-cutting"] },
      { id: "stainless-steel-kitchenware", label: "Stainless Steel Kitchenware", icon: "CookingPot" },
      { id: "roofing-flashing", label: "Roofing & Flashing", icon: "Waves" },
      { id: "stamped-components", label: "Stamped Components", icon: "Badge", categoryKeys: ["pressing"], status: "CONDITIONAL" },
    ]),
  },
  {
    id: "industry", key: "industry", number: "05", label: "Industry", title: "Choose an industry", description: "Select an industry to explore matching machines.", icon: "Factory", enabled: true, position: 4, selectionMode: "SINGLE", role: "RESTRICTION",
    options: options([
      { id: "hvac-ventilation", label: "HVAC & Ventilation", icon: "Wind", categoryKeys: ["rectangular-duct", "round-duct"], status: "CONDITIONAL" },
      { id: "construction", label: "Construction", icon: "HardHat" }, { id: "automotive", label: "Automotive", icon: "CarFront" },
      { id: "electrical-equipment", label: "Electrical Equipment", icon: "CircuitBoard" }, { id: "kitchen-equipment", label: "Kitchen Equipment", icon: "CookingPot" },
      { id: "machinery-manufacturing", label: "Machinery Manufacturing", icon: "Cog" }, { id: "energy-pressure-vessels", label: "Energy & Pressure Vessels", icon: "Cylinder" },
      { id: "metal-furniture", label: "Metal Furniture", icon: "Armchair" }, { id: "recycling", label: "Recycling", icon: "Recycle", categoryKeys: ["shredding"], status: "CONDITIONAL" },
    ]),
  },
  {
    id: "technical-requirements", key: "technical-requirements", number: "06", label: "Technical Requirements", title: "Choose technical requirements", description: "Select technical requirements to explore matching machines.", icon: "SlidersHorizontal", enabled: true, position: 5, selectionMode: "SINGLE", role: "RESTRICTION",
    options: options([
      { id: "thin-sheet-processing", label: "Thin Sheet Processing", icon: "Sheet" }, { id: "thick-plate-processing", label: "Thick Plate Processing", icon: "Square" },
      { id: "long-workpiece-processing", label: "Long Workpiece Processing", icon: "Minus" }, { id: "small-radius-forming", label: "Small Radius Forming", icon: "Spline" },
      { id: "high-accuracy-processing", label: "High-Accuracy Processing", icon: "Ruler" }, { id: "complex-shape-processing", label: "Complex Shape Processing", icon: "Puzzle" },
      { id: "consistent-processing", label: "Consistent Processing", icon: "PanelsTopLeft" }, { id: "special-processing-requirements", label: "Special Processing Requirements", icon: "BadgeCheck" },
    ]),
  },
  {
    id: "production-scale", key: "production-scale", number: "07", label: "Production Scale", title: "Choose a production scale", description: "Select a production scale to explore matching machines.", icon: "Layers3", enabled: true, position: 6, selectionMode: "SINGLE", role: "PREFERENCE",
    options: options([
      { id: "small-workshops", label: "Small Workshops", icon: "Warehouse" }, { id: "medium-sized-production", label: "Medium-Sized Production", icon: "Warehouse" },
      { id: "high-volume-manufacturing", label: "High-Volume Manufacturing", icon: "Factory" }, { id: "complete-production-lines", label: "Complete Production Lines", icon: "Workflow" },
    ]),
  },
  {
    id: "production-goals", key: "production-goals", number: "08", label: "Production Goals", title: "Choose a production goal", description: "Select a production goal to explore matching machines.", icon: "ChartNoAxesCombined", enabled: true, position: 7, selectionMode: "SINGLE", role: "PREFERENCE",
    options: options([
      { id: "cost-effective-solutions", label: "Cost-Effective Solutions", icon: "BadgeDollarSign" }, { id: "energy-efficiency", label: "Energy Efficiency", icon: "Leaf" },
      { id: "high-precision", label: "High Precision", icon: "Crosshair" }, { id: "high-productivity", label: "High Productivity", icon: "ChartNoAxesCombined" },
      { id: "automation-solutions", label: "Automation Solutions", icon: "Bot" }, { id: "heavy-duty-processing", label: "Heavy-Duty Processing", icon: "Anvil" },
      { id: "compact-solutions", label: "Compact Solutions", icon: "Scan" }, { id: "flexible-manufacturing", label: "Flexible Manufacturing", icon: "RefreshCw" },
    ]),
  },
];

export const DEFAULT_SMART_FINDER_DOCUMENT: SmartFinderDocument = {
  version: 1,
  enabled: true,
  content: {
    eyebrow: "ZYRON / INTELLIGENT MACHINE SELECTION",
    title: "Find Your Ideal Machine.",
    subtitle: "Start with what you know. Find the right machine for your application.",
    searchPlaceholder: "Search by machine, process, material, product or industry...",
    selectedLabel: "Selected:",
    clearLabel: "Clear all",
    viewMatchesLabel: "View Matching Machines",
    matchingTitle: "Matching Machines",
    matchingSubtitle: "Discover machine types that match your production requirements.",
    exploreLabel: "Explore Machine",
    showMoreLabel: "Show More Machines",
    noResultsTitle: "No matching machines yet",
    noResultsDescription: "Clear one or more selections, or contact our engineers for a tailored recommendation.",
  },
  dimensions,
};
