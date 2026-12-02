const LEGACY_TITLE = "A Complete Range of Sheet Metal Cutting Solutions";
const LEGACY_IMAGE = "/products/shearing/small-electric/showcase/front-left.webp";
const LEGACY_FIRST_PARAGRAPH = "A shearing machine is an essential piece of equipment in modern sheet metal fabrication. As a sheet metal cutting machine, it uses opposing cutting blades to separate metal sheets and plates along a straight line, preparing accurate blanks for subsequent manufacturing processes.";

export const SHEARING_OVERVIEW_DESIGN_CONTENT = {
  eyebrow: "SHEARING MACHINE OVERVIEW",
  title: "What Is a Shearing Machine?",
  description: "",
  definition: "",
  workingPrinciple: "",
  advantages: [],
  applications: [],
  facts: [],
  paragraphs: [
    "A shearing machine, also known as a sheet metal shear or metal shearing machine, is designed to cut metal sheets and plates into precise sizes. It works by applying shearing force between an upper moving blade and a lower fixed blade. As the upper blade moves downward, the metal is separated along a straight cutting line, producing clean and accurate cuts for sheet metal fabrication.",
    "ZYRON develops a comprehensive range of metal shearing machines featuring robust structures, reliable cutting performance and flexible configurations. From small workshops to demanding industrial production, our machines meet different requirements for material thickness, cutting length, accuracy and production efficiency, providing dependable sheet metal cutting solutions.",
  ],
  applicationCards: [],
  image: "/products/shearing/overview/shearing-principle-diagram.png",
  imageAlt: "Comparison of guillotine and swing beam shear cutting principles",
  imageCaption: "",
  principleImage: "",
  principleImageAlt: "",
  layout: "SHEARING_DIAGRAM" as const,
  highlightTerms: [
    "sheet metal shear",
    "metal shearing machine",
    "metal shearing machines",
  ],
  diagramAnnotations: [
    { id: "guillotine-top-blade", text: "Top Blade", xPercent: 24.2, yPercent: 31.6, kind: "CALLOUT" as const, align: "LEFT" as const },
    { id: "guillotine-plate", text: "Plate", xPercent: 41.3, yPercent: 42.7, kind: "CALLOUT" as const, align: "LEFT" as const },
    { id: "guillotine-bottom-blade", text: "Bottom Blade", xPercent: 28.1, yPercent: 56.2, kind: "CALLOUT" as const, align: "LEFT" as const },
    { id: "guillotine-blade-gap", text: "Blade Gap", xPercent: 31.4, yPercent: 65.8, kind: "CALLOUT" as const, align: "LEFT" as const },
    { id: "guillotine-caption", text: "Guillotine", xPercent: 25.4, yPercent: 86.1, kind: "CAPTION" as const, align: "CENTER" as const },
    { id: "swing-beam-top-blade", text: "Top Blade", xPercent: 71.8, yPercent: 34.2, kind: "CALLOUT" as const, align: "LEFT" as const },
    { id: "swing-beam-plate", text: "Plate", xPercent: 89.3, yPercent: 42.9, kind: "CALLOUT" as const, align: "LEFT" as const },
    { id: "swing-beam-bottom-blade", text: "Bottom Blade", xPercent: 76.2, yPercent: 56.2, kind: "CALLOUT" as const, align: "LEFT" as const },
    { id: "swing-beam-blade-gap", text: "Blade Gap", xPercent: 79.7, yPercent: 65.8, kind: "CALLOUT" as const, align: "LEFT" as const },
    { id: "swing-beam-caption", text: "Swing beam shear", xPercent: 75.1, yPercent: 86.1, kind: "CAPTION" as const, align: "CENTER" as const },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExactLegacyShearingOverview(content: Record<string, unknown>) {
  const paragraphs = content.paragraphs;
  return content.anchorId === "overview"
    && content.title === LEGACY_TITLE
    && content.image === LEGACY_IMAGE
    && Array.isArray(paragraphs)
    && paragraphs[0] === LEGACY_FIRST_PARAGRAPH
    && content.layout === undefined;
}

export function upgradeShearingOverviewContent(raw: unknown): unknown {
  if (!isRecord(raw) || !isExactLegacyShearingOverview(raw)) return raw;
  return { ...raw, ...SHEARING_OVERVIEW_DESIGN_CONTENT };
}
