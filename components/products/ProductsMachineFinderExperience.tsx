"use client";

import { useRef, useState } from "react";

import { IntelligentMachineFinder } from "@/components/products/IntelligentMachineFinder";
import {
  ProductExplorer,
  type ProductExplorerViewCategory,
} from "@/components/products/ProductExplorer";
import type { ProductExplorerCategoryKey, ProductExplorerContent } from "@/lib/product-explorer/config";
import type { MachineFinderItem } from "@/lib/machine-finder/types";
import type { MachineFinderContent } from "@/lib/machine-finder/config";
import { trackMachineFinderEvent } from "@/lib/machine-finder/events";

export function ProductsMachineFinderExperience({
  content,
  categories,
  items,
  finderContent,
  nodeId,
}: {
  content: ProductExplorerContent;
  categories: ProductExplorerViewCategory[];
  items: MachineFinderItem[];
  finderContent: MachineFinderContent;
  nodeId: string;
}) {
  const initialKey = categories.some((category) => category.key === content.defaultCategoryKey)
    ? content.defaultCategoryKey
    : categories[0]?.key;
  const [activeCategoryKey, setActiveCategoryKey] = useState<ProductExplorerCategoryKey | undefined>(initialKey);
  const [finderIntent, setFinderIntent] = useState<"CATEGORY" | "SPECIFICATIONS">("CATEGORY");
  const [requestedProductId, setRequestedProductId] = useState("");
  const finderRef = useRef<HTMLElement>(null);

  function scrollToFinder(intent: "CATEGORY" | "SPECIFICATIONS") {
    setFinderIntent(intent);
    if (intent === "CATEGORY") setRequestedProductId("");
    requestAnimationFrame(() => finderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function changeCategory(category: ProductExplorerViewCategory) {
    setActiveCategoryKey(category.key);
    setFinderIntent("CATEGORY");
    setRequestedProductId("");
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
        onFindMachine={() => scrollToFinder("SPECIFICATIONS")}
      />
      <IntelligentMachineFinder
        ref={finderRef}
        activeCategoryKey={activeCategoryKey}
        intent={finderIntent}
        items={items}
        content={finderContent}
        requestedProductId={requestedProductId}
        onProductRequest={(item) => {
          setActiveCategoryKey(item.categoryKey as ProductExplorerCategoryKey);
          setRequestedProductId(item.id);
          setFinderIntent("SPECIFICATIONS");
          trackMachineFinderEvent({ type: "PRODUCT_SELECT", categoryKey: item.categoryKey, productId: item.id });
        }}
      />
    </>
  );
}
