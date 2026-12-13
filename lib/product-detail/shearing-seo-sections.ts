export type ShearingProductFaqSection = {
  eyebrow: string;
  title: string;
  description: string;
  items: Array<{ id: string; question: string; answer: string }>;
};

export type ShearingRelatedSection = {
  eyebrow: string;
  title: string;
  description: string;
  items: Array<{
    id: string;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    href: string;
    ctaLabel: string;
  }>;
};

const faq = (items: ShearingProductFaqSection["items"]): ShearingProductFaqSection => ({
  eyebrow: "PRODUCT FAQ",
  title: "Frequently Asked Questions",
  description: "Review practical selection questions before confirming material, capacity and machine configuration with our engineering team.",
  items,
});

const FAQ_BY_SLUG: Readonly<Record<string, ShearingProductFaqSection>> = {
  "hydraulic-guillotine-shear": faq([
    { id: "guillotine-working-principle", question: "How does a hydraulic guillotine shear work?", answer: "A hydraulic system drives the guided upper blade beam through a straight shearing cycle. Hold-downs stabilize the sheet, while the backgauge establishes the cutting dimension before the blades separate the material." },
    { id: "guillotine-thick-plate", question: "Can a hydraulic guillotine shear cut thick steel plates?", answer: "It can cut plate only within the selected model’s rated conditions. Material grade, tensile strength, thickness and cutting length must all be checked against the verified specification table before a machine is selected." },
    { id: "guillotine-rake-angle", question: "Why is the rake angle adjustable?", answer: "Rake-angle adjustment helps match the cutting setup to the sheet and working length, influencing cutting force, deformation and edge quality. The final setting must follow the machine documentation and the confirmed material condition." },
    { id: "guillotine-nc-cnc", question: "What is the difference between an NC and CNC guillotine shear?", answer: "An NC configuration commonly provides programmable backgauge and cycle settings, while a CNC configuration may support broader process control. The exact functions depend on the controller and machine configuration included in the quotation." },
    { id: "guillotine-price", question: "How much does a hydraulic guillotine shearing machine cost?", answer: "Pricing depends on cutting thickness, working length, controller, backgauge, safety equipment, options and delivery scope. Submit the material and production requirements for a model-specific technical and commercial quotation." },
  ]),
  "hydraulic-swing-beam-shear": faq([
    { id: "swing-working-principle", question: "What is a hydraulic swing beam shear?", answer: "A hydraulic swing beam shear moves the upper blade on a pivoting beam through an arc. The sheet is positioned by the backgauge and secured by hold-downs before the hydraulic cutting cycle begins." },
    { id: "swing-vs-guillotine", question: "What is the difference between swing beam and guillotine shears?", answer: "A swing beam follows a pivoting cutting path, while a guillotine design guides the blade beam in a near-linear motion. Selection depends on material, thickness, length, setup requirements and production priorities." },
    { id: "swing-stainless", question: "Can a swing beam shear cut stainless steel?", answer: "Stainless steel may be cut only when its grade, tensile strength, thickness and required length fall within the selected model’s confirmed capacity. Mild-steel ratings must not be treated as identical stainless capacity." },
    { id: "swing-clearance", question: "Is blade clearance adjustable on a swing beam shear?", answer: "Blade clearance is configurable on the published swing-beam platform so it can be matched to the material and sheet thickness. The available adjustment method depends on the selected machine configuration." },
    { id: "swing-maintenance", question: "What maintenance does a hydraulic swing beam shear require?", answer: "Routine work includes inspecting the hydraulic system, blades, hold-downs, backgauge, guards and lubrication points. Service intervals and adjustment procedures must follow the delivered machine manual." },
  ]),
  "energy-saving-electric-shearing-machine": faq([
    { id: "electric-working-principle", question: "How does an electric shearing machine work?", answer: "An electric motor drives the mechanical transmission that powers the cutting cycle. The operator positions the sheet against the backgauge, then activates the machine within the selected model’s rated capacity." },
    { id: "electric-energy-use", question: "Do electric shearing machines use less energy than hydraulic shears?", answer: "Energy use depends on motor size, duty cycle, production volume and the compared hydraulic system. The mechanical drive avoids a hydraulic cutting circuit, but no fixed saving should be assumed without measured operating data." },
    { id: "electric-hydraulic-oil", question: "Does an electric shear require hydraulic oil?", answer: "The Q11G electric cutting drive is mechanical rather than hydraulically powered, so its shearing cycle does not depend on a hydraulic power unit. Confirm any auxiliary equipment included with the selected configuration." },
    { id: "electric-thickness", question: "What thickness can a Q11G electric shear cut?", answer: "Capacity varies by Q11G model and by material strength, thickness and cutting width. Use the verified technical table for preliminary selection and obtain engineering confirmation before quotation or production." },
    { id: "electric-feeding", question: "Is automatic sheet feeding available?", answer: "Automatic feeding must not be assumed as standard equipment. If automated handling is required, provide the sheet size, material, cycle target and line layout so compatibility can be reviewed as a separate engineered configuration." },
  ]),
  "compact-electric-shearing-machine": faq([
    { id: "small-electric-definition", question: "What is a small electric shearing machine?", answer: "It is a compact motor-driven shear intended for straight cutting of compatible thin sheet within its rated capacity. Its smaller format supports workshops that do not require a larger hydraulic machine." },
    { id: "small-electric-widths", question: "What cutting widths are available?", answer: "The published Q11G small-electric range covers nominal working widths from 600 to 2500 mm. Final selection must also account for material grade, thickness and the required production workflow." },
    { id: "small-electric-thickness", question: "What is the maximum cutting thickness?", answer: "Maximum thickness depends on the specific model, material tensile strength and cutting width. Review the page’s verified model table and request engineering confirmation rather than applying one universal thickness value." },
    { id: "small-electric-vs-foot", question: "Is a small electric shear better than a manual foot shear?", answer: "An electric shear is generally suited to more frequent powered cycles, while a foot shear supports intermittent manual work without electricity. The better choice depends on sheet capacity, volume and workshop utilities." },
    { id: "small-electric-workshop", question: "Can a compact electric shear be used in a small workshop?", answer: "Its compact format is intended for space-conscious workshops, provided the installation has suitable power, safe material-handling clearance and a model rated for the required sheet material and dimensions." },
  ]),
  "foot-shear": faq([
    { id: "foot-working-principle", question: "How does a foot operated shearing machine work?", answer: "The operator presses the foot pedal to move a mechanical linkage and perform the cutting stroke. A return mechanism brings the assembly back after the pedal is released for the next manual cycle." },
    { id: "foot-electricity", question: "Does a foot shear require electricity?", answer: "The Q11 foot-operated shear uses manual mechanical power for the cutting cycle and does not require an electrical cutting drive. Safe floor space and suitable manual sheet handling are still required." },
    { id: "foot-sizes", question: "What sizes are available for the Q11 foot shear?", answer: "The published Q11 range includes nominal 1000, 1300 and 1500 mm working widths. Material grade and sheet thickness must still be checked against the selected model’s verified capacity." },
    { id: "foot-stainless", question: "Can a foot shear cut stainless steel?", answer: "Only if the stainless grade, tensile strength, thickness and width are within the selected model’s confirmed rating. Do not apply a mild-steel capacity directly to stainless steel without engineering review." },
    { id: "foot-vs-electric", question: "When should I choose an electric shear instead of a foot shear?", answer: "Choose an electric shear when powered cycling better matches the required volume and workflow. A foot shear is more appropriate for compatible light sheet, intermittent work and locations where electricity-free operation is useful." },
  ]),
};

const product = (id: string, title: string, description: string, image: string, href: string) => ({
  id,
  title,
  description,
  image,
  imageAlt: `ZYRON ${title.toLowerCase()}`,
  href,
  ctaLabel: "Learn More",
});

const RELATED_BY_SLUG: Readonly<Record<string, ShearingRelatedSection>> = {
  "hydraulic-guillotine-shear": {
    eyebrow: "RELATED MACHINES",
    title: "Compare Shearing Solutions",
    description: "Review an alternative hydraulic cutting motion or return to the complete shearing-machine range.",
    items: [
      product("hydraulic-swing-beam-shear", "Hydraulic Swing Beam Shearing Machine", "Compare a pivoting hydraulic cutting motion for general sheet-metal fabrication.", "/_optimized/products/shearing/product-range/hydraulic-swing-beam-shearing-machine.webp", "/products/hydraulic-swing-beam-shear"),
      product("shearing-machines-series", "Shearing Machines Series", "Compare manual, electric and hydraulic shears by material, capacity and production requirements.", "/_optimized/products/explorer/shearing-machines.webp", "/products/series/shearing-machines"),
    ],
  },
  "hydraulic-swing-beam-shear": {
    eyebrow: "RELATED MACHINES",
    title: "Compare Shearing Solutions",
    description: "Compare other ZYRON shears for different cutting motions and production requirements.",
    items: [
      product("hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine", "Explore guided blade movement and adjustable rake-angle capability.", "/_optimized/products/shearing/hydraulic-guillotine-shearing-machine-hero.webp", "/products/hydraulic-guillotine-shear"),
      product("energy-saving-electric-shear", "Energy-Saving Electric Shearing Machine", "Review mechanical electric shearing for compatible thin-sheet production.", "/_optimized/products/shearing/product-range/energy-saving-electric-shearing-machine.webp", "/products/energy-saving-electric-shearing-machine"),
    ],
  },
  "energy-saving-electric-shearing-machine": {
    eyebrow: "RELATED MACHINES",
    title: "Compare Shearing Solutions",
    description: "Compare compact electric and hydraulic alternatives before selecting a cutting platform.",
    items: [
      product("small-electric-shear", "Small Electric Shearing Machine", "Compact powered cutting for compatible light-sheet workshop requirements.", "/_optimized/products/shearing/product-range/small-electric-sheet-metal-shearing-machine.webp", "/products/small-electric-shearing-machine"),
      product("hydraulic-swing-beam-shear", "Hydraulic Swing Beam Shearing Machine", "Hydraulic cutting for broader sheet-metal production requirements.", "/_optimized/products/shearing/product-range/hydraulic-swing-beam-shearing-machine.webp", "/products/hydraulic-swing-beam-shear"),
    ],
  },
  "compact-electric-shearing-machine": {
    eyebrow: "RELATED MACHINES",
    title: "Compare Shearing Solutions",
    description: "Compare manual and larger electric alternatives for different workshop volumes.",
    items: [
      product("foot-shear", "Foot Operated Shearing Machine", "Electricity-free manual cutting for compatible light-sheet work.", "/_optimized/products/shearing/product-range/foot-operated-sheet-metal-shear.webp", "/products/foot-shear"),
      product("energy-saving-electric-shear", "Energy-Saving Electric Shearing Machine", "Mechanical electric shearing for repeatable workshop production.", "/_optimized/products/shearing/product-range/energy-saving-electric-shearing-machine.webp", "/products/energy-saving-electric-shearing-machine"),
    ],
  },
};

export function shearingFaqForProduct(slug: string) {
  return FAQ_BY_SLUG[slug] ?? null;
}

export function shearingRelatedProductsForProduct(slug: string) {
  return RELATED_BY_SLUG[slug] ?? null;
}
