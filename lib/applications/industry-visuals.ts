export interface IndustryVisual {
  src: string;
  alt: string;
  focalPoint: { x: number; y: number };
}

const visuals: Record<string, IndustryVisual> = {
  "IND-01": { src: "/_optimized/products/electro-hydraulic-servo-cnc-press-brake-applications/electrical-cabinet-manufacturing.webp", alt: "Electrical cabinet fabrication in a sheet metal workshop", focalPoint: { x: 52, y: 48 } },
  "IND-02": { src: "/products/manual-folding-applications/hvac-duct-panel-folding.webp", alt: "HVAC sheet metal duct panel fabrication", focalPoint: { x: 50, y: 48 } },
  "IND-03": { src: "/products/manual-folding-applications/architectural-sheet-metal.webp", alt: "Architectural sheet metal components and panels", focalPoint: { x: 50, y: 50 } },
  "IND-04": { src: "/_optimized/products/fiber-tube-laser-cutting-machine-applications/metal-furniture.webp", alt: "Metal furniture components in fabrication", focalPoint: { x: 50, y: 50 } },
  "IND-05": { src: "/_optimized/products/shearing/small-electric/industries/commercial-kitchen-and-foodservice-equipment-manufacturing.webp", alt: "Commercial kitchen and food service equipment", focalPoint: { x: 50, y: 50 } },
  "IND-06": { src: "/products/foot-shear-content/material-stainless-steel.webp", alt: "Stainless steel sheet used for food processing equipment", focalPoint: { x: 50, y: 50 } },
  "IND-07": { src: "/_optimized/products/fiber-tube-laser-cutting-machine-applications/automotive-motorcycle-parts.webp", alt: "Automotive metal parts and vehicle fabrication", focalPoint: { x: 50, y: 50 } },
  "IND-08": { src: "/_optimized/products/production-solutions/automated-laser-cutting.webp", alt: "Precision sheet metal production for railway equipment", focalPoint: { x: 50, y: 50 } },
  "IND-09": { src: "/_optimized/products/hydraulic-four-roll-plate-rolling-machine-applications/shipbuilding-components.webp", alt: "Rolled metal components for marine and shipbuilding work", focalPoint: { x: 50, y: 50 } },
  "IND-10": { src: "/_optimized/products/electro-hydraulic-servo-cnc-press-brake-applications/precision-sheet-metal-fabrication.webp", alt: "Precision sheet metal fabrication for aerospace components", focalPoint: { x: 50, y: 50 } },
  "IND-11": { src: "/_optimized/products/fiber-tube-laser-cutting-machine-applications/construction-machinery.webp", alt: "Construction machinery metal component fabrication", focalPoint: { x: 50, y: 50 } },
  "IND-12": { src: "/_optimized/products/fiber-tube-laser-cutting-machine-applications/agricultural-machinery.webp", alt: "Agricultural machinery metal frames and parts", focalPoint: { x: 50, y: 50 } },
  "IND-13": { src: "/_optimized/products/fiber-tube-laser-cutting-machine-applications/machinery-frame.webp", alt: "Industrial machinery frame and automation equipment", focalPoint: { x: 50, y: 50 } },
  "IND-14": { src: "/_optimized/products/hydraulic-four-roll-plate-rolling-machine-applications/wind-tower-sections.webp", alt: "Rolled wind energy tower sections", focalPoint: { x: 50, y: 50 } },
  "IND-15": { src: "/products/manual-folding-applications/electrical-cabinet-enclosure.webp", alt: "Electronics and data center enclosure fabrication", focalPoint: { x: 50, y: 50 } },
  "IND-16": { src: "/_optimized/products/electro-hydraulic-servo-cnc-press-brake-applications/precision-sheet-metal-fabrication.webp", alt: "Precision sheet metal components for medical equipment", focalPoint: { x: 50, y: 50 } },
  "IND-17": { src: "/_optimized/products/shearing/small-electric/industries/home-appliance-and-commercial-refrigeration-equipment-manufacturing.webp", alt: "Home appliance sheet metal manufacturing", focalPoint: { x: 50, y: 50 } },
  "IND-18": { src: "/_optimized/products/fiber-tube-laser-cutting-machine-applications/door-window-frame.webp", alt: "Formed metal frames for elevator systems", focalPoint: { x: 50, y: 50 } },
  "IND-19": { src: "/_optimized/products/production-solutions/automated-plate-rolling-welding.webp", alt: "Fabricated vessels and equipment for environmental systems", focalPoint: { x: 50, y: 50 } },
  "IND-20": { src: "/_optimized/products/hydraulic-four-roll-plate-rolling-machine-applications/pressure-vessel-shells.webp", alt: "Pressure vessel shell manufacturing", focalPoint: { x: 50, y: 50 } },
  "IND-21": { src: "/_optimized/products/sheet-and-tube-fiber-laser-cutting-machine-applications/advertising-signage.webp", alt: "Retail fixtures and public infrastructure metalwork", focalPoint: { x: 50, y: 50 } },
  "IND-22": { src: "/products/foot-shear-content/application-general-fabrication.webp", alt: "General sheet metal job shop fabrication", focalPoint: { x: 50, y: 50 } },
};

export function getIndustryVisual(industryId: string): IndustryVisual {
  return visuals[industryId] ?? {
    src: "/_optimized/products/applications/applications-metal-header.webp",
    alt: "Sheet metal manufacturing applications",
    focalPoint: { x: 50, y: 50 },
  };
}

export const APPLICATIONS_HERO_VISUAL: IndustryVisual = {
  src: "/_optimized/products/applications/applications-metal-header.webp",
  alt: "Finished sheet metal components prepared for manufacturing applications",
  focalPoint: { x: 58, y: 48 },
};
