import type { MachineFinderItem } from "@/lib/machine-finder/types";
import type { SmartFinderDocument, SmartFinderOption, SmartFinderSelection } from "@/lib/machine-finder/smart-config";

export type SmartFinderResult = {
  item: MachineFinderItem;
  status: "VERIFIED" | "CONDITIONAL" | "UNVERIFIED";
  reason: string;
  score: number;
};

function optionRelation(option: SmartFinderOption, item: MachineFinderItem) {
  if (option.unsupportedProductIds.includes(item.id)) return "UNSUPPORTED" as const;
  const matched = option.productIds.includes(item.id) || option.categoryKeys.includes(item.categoryKey);
  if (!matched) return option.productIds.length || option.categoryKeys.length ? "UNSUPPORTED" as const : "UNVERIFIED" as const;
  return option.status === "UNSUPPORTED" ? "UNSUPPORTED" as const : option.status;
}

export function matchSmartFinderItems(
  items: MachineFinderItem[],
  document: SmartFinderDocument,
  selections: SmartFinderSelection,
): SmartFinderResult[] {
  const dimensions = document.dimensions.filter((dimension) => dimension.enabled);

  return items.flatMap((item) => {
    let score = 0;
    let status: SmartFinderResult["status"] = "VERIFIED";
    const reasons: string[] = [];

    for (const dimension of dimensions) {
      const selectedIds = selections[dimension.key] ?? [];
      if (!selectedIds.length) continue;
      const selectedOptions = dimension.options.filter((option) => option.enabled && selectedIds.includes(option.id));
      if (!selectedOptions.length) continue;
      const relations = selectedOptions.map((option) => ({ option, relation: optionRelation(option, item) }));
      const supported = relations.filter(({ relation }) => relation !== "UNSUPPORTED");

      if (dimension.role === "RESTRICTION" && !supported.length) return [];
      if (!supported.length) continue;

      const best = supported.find(({ relation }) => relation === "VERIFIED")
        ?? supported.find(({ relation }) => relation === "CONDITIONAL")
        ?? supported[0];
      if (!best) continue;
      score += dimension.role === "RESTRICTION" ? 20 : 5;
      if (best.relation === "UNVERIFIED") status = "UNVERIFIED";
      else if (best.relation === "CONDITIONAL" && status === "VERIFIED") status = "CONDITIONAL";
      reasons.push(best.option.reason);
    }

    return [{
      item,
      status,
      reason: reasons[0] ?? "Available in the published ZYRON product range.",
      score,
    }];
  }).sort((a, b) => b.score - a.score || a.item.position - b.item.position);
}
