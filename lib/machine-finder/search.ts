import type { MachineFinderItem } from "@/lib/machine-finder/types";

export function normalizeMachineFinderText(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[×✕]/g, "x")
    .replace(/(?<=\d)x(?=\d)/g, " x ")
    .replace(/[‐‑‒–—−/_.-]+/g, " ")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function scoreItem(item: MachineFinderItem, normalizedQuery: string) {
  if (!normalizedQuery) return 0;
  const productName = normalizeMachineFinderText(item.name);
  const aliases = item.aliases.map(normalizeMachineFinderText);
  const models = item.models.flatMap((model) => [model.name, model.sku ?? ""]).map(normalizeMachineFinderText);
  if (models.includes(normalizedQuery)) return 1_000;
  if (productName === normalizedQuery) return 900;
  if (aliases.includes(normalizedQuery)) return 800;
  if (models.some((value) => value.startsWith(normalizedQuery))) return 700;
  if (productName.startsWith(normalizedQuery)) return 600;
  const haystack = normalizeMachineFinderText([
    item.name,
    item.summary,
    item.categoryName,
    ...item.aliases,
    ...item.models.flatMap((model) => [model.name, model.sku ?? ""]),
  ].join(" "));
  const terms = normalizedQuery.split(" ").filter(Boolean);
  if (!terms.every((term) => haystack.includes(term))) return -1;
  return 400 + terms.reduce((score, term) => score + (productName.includes(term) ? 10 : 0), 0);
}

export function searchMachineFinderItems(
  items: MachineFinderItem[],
  options: { query: string; categoryKey: string },
) {
  const normalizedQuery = normalizeMachineFinderText(options.query);
  return items
    .filter((item) => !options.categoryKey || item.categoryKey === options.categoryKey)
    .map((item) => ({ item, score: scoreItem(item, normalizedQuery) }))
    .filter(({ score }) => score >= 0)
    .sort((left, right) => right.score - left.score || left.item.position - right.item.position || left.item.id.localeCompare(right.item.id))
    .map(({ item }) => item);
}
