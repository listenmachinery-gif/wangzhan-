"use client";

import { useRef, useState } from "react";

import { SmartMachineFinder } from "@/components/products/SmartMachineFinder";
import {
  ProductExplorer,
  type ProductExplorerViewCategory,
} from "@/components/products/ProductExplorer";
import type { ProductExplorerCategoryKey, ProductExplorerContent } from "@/lib/product-explorer/config";
import type { MachineFinderItem } from "@/lib/machine-finder/types";
import type { SmartFinderDocument } from "@/lib/machine-finder/smart-config";
import { trackMachineFinderEvent } from "@/lib/machine-finder/events";

export function ProductsMachineFinderExperience({
  content,
  categories,
  items,
  finderDocument,
  nodeId,
}: {
  content: ProductExplorerContent;
  categories: ProductExplorerViewCategory[];
  items: MachineFinderItem[];
  finderDocument: SmartFinderDocument;
  nodeId: string;
}) {
  const initialKey = categories.some((category) => category.key === content.defaultCategoryKey)
    ? content.defaultCategoryKey
    : categories[0]?.key;
  const [activeCategoryKey, setActiveCategoryKey] = useState<ProductExplorerCategoryKey | undefined>(initialKey);
  const [finderIntent, setFinderIntent] = useState<"CATEGORY" | "SEARCH">("CATEGORY");
  const finderRef = useRef<HTMLElement>(null);

  function scrollToFinder(intent: "CATEGORY" | "SEARCH") {
    setFinderIntent(intent);
    requestAnimationFrame(() => finderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function changeCategory(category: ProductExplorerViewCategory) {
    setActiveCategoryKey(category.key);
    setFinderIntent("CATEGORY");
    trackMachineFinderEvent({ type: "CATEGORY_SELECT", categoryKey: category.key });
  }

  if (!activeCategoryKey) return null;

  return (
    <>
      <ProductExplorer
        content={content}
        categories={categories}
        nodeId={nodeId}
        activeCategoryKey={activeCategoryKey}
        onCategoryChange={changeCategory}
        showProductCards={false}
        onExploreMachines={() => scrollToFinder("CATEGORY")}
        onFindMachine={() => scrollToFinder("SEARCH")}
      />
      <SmartMachineFinder
        ref={finderRef}
        activeCategoryKey={activeCategoryKey}
        intent={finderIntent}
        items={items}
        document={finderDocument}
      />
    </>
  );
}
