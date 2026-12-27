import { rangedFolderModels, type FolderSpecifications } from "./qws-specs";

export const WS_SLUG = "manual-sheet-metal-folding-machine";
export const WS_NAME = "Manual Sheet Metal Folding Machine";
const fields = ["model", "minimum_bending_angle", "weight", "processing_plate_thickness", "maximum_processing_length", "overall_dimensions"] as const;

export function wsModelNames(text: string) {
  return text.replace(/\bWS-1\.5\s*[X×]\s*(1300|1500|2000|2500)B?\b/gi, "WS-1.5X$1");
}

export function wsModels(specs: Pick<FolderSpecifications, "rows">) {
  return rangedFolderModels(specs, "WS", fields, 3, 4, wsModelNames);
}

export function wsHeaders(specs: FolderSpecifications) {
  return fields.map((key) => specs.columns.find((column) => column.key === key)?.label ?? key);
}
