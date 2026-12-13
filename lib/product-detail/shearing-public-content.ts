const SHEARING_INQUIRY_NAMES: Readonly<Record<string, string>> = {
  "hydraulic-guillotine-shear": "Hydraulic Guillotine Shearing Machine",
  "hydraulic-swing-beam-shear": "Hydraulic Swing Beam Shearing Machine",
  "energy-saving-electric-shearing-machine": "Energy-Saving Electric Shearing Machine",
  "compact-electric-shearing-machine": "Small Electric Shearing Machine",
  "foot-shear": "Foot Operated Shearing Machine",
};

export function isShearingProductDetail(slug: string) {
  return Boolean(SHEARING_INQUIRY_NAMES[slug]);
}

const COPIED_GUILLOTINE_FORM_DESCRIPTION = /selected product,?\s+Hydraulic Guillotine Shear(?:ing Machine)?/i;
const COPIED_GUILLOTINE_ALT = /hydraulic guillotine shear(?:ing machine)?/i;
const MATERIAL_ALTS: Readonly<Record<string, string>> = {
  "mild steel": "Mild steel sheets for sheet metal fabrication",
  "galvanized steel": "Zinc-coated galvanized steel sheets",
  "galvanized sheet": "Zinc-coated galvanized steel sheets",
  "stainless steel": "Brushed stainless steel sheets",
  aluminum: "Aluminum sheets for metal fabrication",
  "aluminum plate": "Aluminum sheets for metal fabrication",
  copper: "Copper metal sheets",
  "copper plate": "Copper metal sheets",
  "prepainted steel": "Prepainted color-coated steel sheets",
  "prepainted sheet": "Prepainted color-coated steel sheets",
};

export function shearingInquiryProductName(slug: string, fallbackName: string) {
  return SHEARING_INQUIRY_NAMES[slug] ?? fallbackName;
}

export function resolveShearingInquiryDescription(
  slug: string,
  productName: string,
  currentDescription: string,
) {
  if (slug !== "hydraulic-guillotine-shear" && SHEARING_INQUIRY_NAMES[slug] && COPIED_GUILLOTINE_FORM_DESCRIPTION.test(currentDescription)) {
    return `Your inquiry will include the ${productName}.`;
  }
  return currentDescription;
}

export function resolveShearingImageAlt({
  slug,
  kind,
  label,
  currentAlt,
}: {
  slug: string;
  kind: "material" | "component";
  label: string;
  currentAlt: string;
}) {
  if (slug === "hydraulic-guillotine-shear" || !SHEARING_INQUIRY_NAMES[slug] || !COPIED_GUILLOTINE_ALT.test(currentAlt)) {
    return currentAlt;
  }
  if (kind === "material") {
    return MATERIAL_ALTS[label.trim().toLowerCase()] ?? currentAlt;
  }
  return `${label} on a ${SHEARING_INQUIRY_NAMES[slug]}`;
}
