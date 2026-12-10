import type { ProductExplorerContent } from "@/lib/product-explorer/config";
import type { MachineFinderItem } from "@/lib/machine-finder/types";

export function applyProductCardOverrideToMachineFinderItem(
  item: MachineFinderItem,
  overrides: ProductExplorerContent["productCardOverrides"],
): MachineFinderItem {
  const override = overrides.find((candidate) => candidate.productId === item.id);
  if (!override) return item;
  return {
    ...item,
    name: override.title,
    summary: override.summary,
    image: override.image,
    imageAlt: override.imageAlt,
  };
}
