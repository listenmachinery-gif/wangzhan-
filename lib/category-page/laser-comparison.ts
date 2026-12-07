import type { CategoryComparisonContent } from "@/lib/category-page/types";

const MACHINE_COLUMNS = [
  {
    slug: "single-table-fiber-laser-cutting-machine",
    name: "Single-Table Fiber Laser Cutting Machine",
  },
  {
    slug: "sheet-and-tube-fiber-laser-cutting-machine",
    name: "Sheet and Tube Fiber Laser Cutting Machine",
  },
  {
    slug: "fiber-tube-laser-cutting-machine",
    name: "Fiber Tube Laser Cutting Machine",
  },
] as const;

export const LASER_COMPARISON_COPY = {
  eyebrow: "MACHINE COMPARISON",
  title: "Find the Right Fiber Laser Cutting Solution for Your Production.",
  description: "Compare ZYRON's three fiber laser cutting machine types, from dedicated sheet metal cutting to integrated sheet-and-tube processing and specialized tube laser cutting, to identify the right solution for your material dimensions, cutting requirements and production needs.",
  comparison: {
    headers: [
      "COMPARISON ITEM",
      ...MACHINE_COLUMNS.map((machine) => machine.name),
    ],
    rows: [
      [
        "Primary Cutting Application",
        "Precision cutting of flat metal sheets and plates",
        "Integrated cutting of metal sheets, tubes and compatible profiles",
        "Dedicated cutting of metal tubes, pipes and structural profiles",
      ],
      [
        "Cutting Format & Workpiece Geometry",
        "2D flat-sheet cutting, complex contours, holes and profiles",
        "2D sheet cutting combined with rotary tube and profile cutting",
        "Rotary tube cutting, holes, slots, notches and complex tubular intersections",
      ],
      [
        "Machine Structure & Motion System",
        "Single cutting table with CNC-controlled X/Y motion and a fiber laser cutting head",
        "Integrated sheet cutting bed with tube chucks, rotary axis and support system",
        "Dedicated tube-processing bed with CNC-controlled rotary chucks and tube support",
      ],
      [
        "Material Compatibility & Capacity",
        "Mild steel, stainless steel, aluminum and other laser-compatible sheet metals",
        "Compatible sheet metals plus round, square and rectangular tubes within rated limits",
        "Round, square, rectangular and selected open profiles within chuck and support limits",
      ],
      [
        "Laser Power & Cutting Performance",
        "Configurable fiber laser power for required sheet thickness, contour quality and cutting speed",
        "Laser power and process parameters matched to both sheet and tube cutting requirements",
        "Power, chuck dynamics and tube-processing parameters optimized for supported tube thicknesses and profiles",
      ],
      [
        "Cutting Accuracy & Edge Quality",
        "CNC contour control with stable sheet positioning and calibrated cutting parameters",
        "Precision sheet cutting and coordinated rotary-axis control for tube processing",
        "Rotary-axis synchronization, controlled clamping and tube support for consistent profile cutting",
      ],
      [
        "CNC Control & Automation",
        "CNC nesting, cutting-path optimization and optional sheet loading/unloading",
        "Integrated sheet-and-tube programming, nesting and rotary-axis control",
        "Tube nesting, rotary cutting programs, and optional automatic loading/unloading",
      ],
      [
        "Production Efficiency & Key Advantage",
        "Efficient dedicated sheet processing with straightforward material handling",
        "Flexible sheet-and-tube production within one machine footprint",
        "Specialized tube-processing workflow with reduced manual setup and secondary machining requirements for suitable parts",
      ],
    ],
  },
  disclaimer: "Selection depends on material type, sheet dimensions, tube diameter, wall thickness, cutting accuracy and production volume.",
  ctaTitle: "Not sure which laser cutting machine fits your application?",
  ctaDescription: "Compare your material, sheet size, tube dimensions, cutting thickness and production requirements with our engineering team.",
  ctaLabel: "GET MACHINE RECOMMENDATION",
  ctaHref: "#machine-selector",
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function productSlug(product: CategoryComparisonContent["products"][number]) {
  return product.href.startsWith("/products/") ? product.href.slice(10).split(/[?#]/)[0] : "";
}

function comparisonProducts(currentProducts: CategoryComparisonContent["products"] = []): CategoryComparisonContent["products"] {
  return MACHINE_COLUMNS.map((machine) => {
    const current = currentProducts.find((product) => productSlug(product) === machine.slug || product.name === machine.name);
    return {
      id: current?.id || `compare-${machine.slug}`,
      name: machine.name,
      image: current?.image || "",
      imageAlt: current?.imageAlt || machine.name,
      href: `/products/${machine.slug}`,
    };
  });
}

export function createLaserComparisonContent(currentProducts: CategoryComparisonContent["products"] = []): CategoryComparisonContent {
  return {
    enabled: true,
    anchorId: "machine-comparison",
    navigationLabel: "Machine Comparison",
    showInNavigation: true,
    ...LASER_COMPARISON_COPY,
    layout: "SHEARING_MATRIX",
    products: comparisonProducts(currentProducts),
    comparison: {
      headers: [...LASER_COMPARISON_COPY.comparison.headers],
      rows: LASER_COMPARISON_COPY.comparison.rows.map((row) => [...row]),
    },
    comparisonTables: [],
    secondaryDisclaimer: "",
  };
}

function isExactLegacyLaserComparison(raw: Record<string, unknown>) {
  const comparison = raw.comparison;
  if (!isRecord(comparison) || !Array.isArray(comparison.headers) || !Array.isArray(comparison.rows)) return false;
  return raw.anchorId === "machine-comparison"
    && raw.title === "Find the Right Fiber Laser Cutting Machine Series for Your Production."
    && raw.layout === "SHEARING_MATRIX"
    && JSON.stringify(comparison.headers) === JSON.stringify([
      "COMPARISON ITEM",
      "Exchange-Table Fiber Laser Cutting Machine",
      "Fiber Tube Laser Cutting Machine",
      "Sheet and Tube Fiber Laser Cutting Machine",
      "Single-Table Fiber Laser Cutting Machine",
    ])
    && JSON.stringify(comparison.rows.map((row) => Array.isArray(row) ? row[0] : null)) === JSON.stringify([
      "Product Positioning",
      "Typical Application",
      "Selection Basis",
      "Configuration",
      "Engineering Support",
    ]);
}

export function upgradeLaserComparisonContent(raw: unknown): unknown {
  if (!isRecord(raw) || !isExactLegacyLaserComparison(raw)) return raw;
  const currentProducts = Array.isArray(raw.products)
    ? raw.products.filter(isRecord) as CategoryComparisonContent["products"]
    : [];
  return createLaserComparisonContent(currentProducts);
}
