export const FOLDING_V2_FINGERPRINT = "zyron-folding-v2";

export const foldingSeriesCodes = {
  "manual-sheet-metal-folding-machine": "WS",
  "pneumatic-sheet-metal-folding-machine": "QWS",
  "electric-sheet-metal-folding-machine": "DWS",
  "hydraulic-sheet-metal-folding-machine": "HWS",
} as const;

export function isFoldingMachine(slug: string): slug is keyof typeof foldingSeriesCodes {
  return Object.hasOwn(foldingSeriesCodes, slug);
}

export const foldingIcons = [
  "advantage-arrow-down-to-line",
  "advantage-arrow-down-up",
  "advantage-drafting-compass",
  "advantage-fan",
  "advantage-footprints",
  "advantage-hand",
  "advantage-layers",
  "advantage-move-horizontal",
  "advantage-panel-top",
  "advantage-panels-top-left",
  "advantage-plug-zap",
  "advantage-replace",
  "advantage-rotate-ccw",
  "advantage-ruler",
  "advantage-settings",
  "advantage-wind",
  "overview-arrow-down-to-line",
  "overview-drafting-compass",
  "overview-footprints",
  "overview-hand",
  "overview-layers",
  "overview-move-horizontal",
  "overview-rotate-ccw",
  "overview-ruler",
  "overview-settings",
  "overview-table-2",
  "overview-unplug",
  "overview-wind",
  "quote-file-check-2",
  "quote-ruler",
  "quote-scroll-text",
  "quote-settings-2",
] as const;

export type FoldingIcon = (typeof foldingIcons)[number];

// The V2 public export contains no approved workpiece images.
const approvedFoldingWorkpieces: ReadonlySet<string> = new Set();

export function isApprovedFoldingWorkpiece(src: string) {
  return approvedFoldingWorkpieces.has(src);
}

export function normalizePneumaticModel(value: string) {
  return value.replace(/\bQS(?=\b|1\.5)/gi, "QWS");
}
