import { describe, expect, it } from "vitest";

import {
  ADDITIONAL_ABOUT_DELIVERY_PROCESSES,
  ensureSixAboutDeliveryProcesses,
} from "@/lib/page-builder/about-delivery-processes";
import { aboutZyronDocument } from "@/lib/page-builder/about-zyron-content";
import type { PageDocument, PageNode } from "@/lib/page-builder/schema";

type DeliveryItem = {
  number: string;
  title: string;
  description: string;
  src: string;
  alt: string;
  href: string;
  focus: string;
};

function globalNode(document: PageDocument) {
  return document.nodes.find((node) => node.type === "ABOUT_GLOBAL_DELIVERY") as PageNode;
}

function withItems(items: DeliveryItem[]): PageDocument {
  return {
    ...aboutZyronDocument,
    nodes: aboutZyronDocument.nodes.map((node) => node.type === "ABOUT_GLOBAL_DELIVERY"
      ? { ...node, content: { ...(node.content as Record<string, unknown>), items } }
      : node),
  };
}

describe("ensureSixAboutDeliveryProcesses", () => {
  const defaults = (globalNode(aboutZyronDocument).content as { items: DeliveryItem[] }).items;

  it("appends only processes 04-06 to a legacy three-item document", () => {
    const legacy = withItems(defaults.slice(0, 3));
    const beforeGlobal = structuredClone(globalNode(legacy).content);
    const beforeOtherNodes = legacy.nodes.filter((node) => node.type !== "ABOUT_GLOBAL_DELIVERY");

    const normalized = ensureSixAboutDeliveryProcesses(legacy);
    const normalizedGlobal = globalNode(normalized).content as { items: DeliveryItem[] } & Record<string, unknown>;

    expect(normalizedGlobal.items).toHaveLength(6);
    expect(normalizedGlobal.items.slice(0, 3)).toEqual((beforeGlobal as { items: DeliveryItem[] }).items);
    expect(normalizedGlobal.items.slice(3)).toEqual(ADDITIONAL_ABOUT_DELIVERY_PROCESSES);
    expect({ ...normalizedGlobal, items: undefined }).toEqual({ ...(beforeGlobal as Record<string, unknown>), items: undefined });
    expect(normalized.nodes.filter((node) => node.type !== "ABOUT_GLOBAL_DELIVERY")).toEqual(beforeOtherNodes);
  });

  it("keeps a customized fourth process and appends only missing defaults", () => {
    const customizedFourth: DeliveryItem = {
      ...ADDITIONAL_ABOUT_DELIVERY_PROCESSES[0],
      title: "Customer Approved Final Review",
      description: "Keep this custom copy.",
    };
    const legacy = withItems([...defaults.slice(0, 3), customizedFourth]);

    const normalized = ensureSixAboutDeliveryProcesses(legacy);
    const items = (globalNode(normalized).content as { items: DeliveryItem[] }).items;

    expect(items).toHaveLength(6);
    expect(items[3]).toEqual(customizedFourth);
    expect(items.slice(4).map((item) => item.number)).toEqual(["05", "06"]);
  });

  it("returns an already complete document unchanged and never truncates extra items", () => {
    const completeItems = [...defaults.slice(0, 3), ...ADDITIONAL_ABOUT_DELIVERY_PROCESSES];
    const complete = withItems(completeItems);
    expect(ensureSixAboutDeliveryProcesses(complete)).toBe(complete);

    const extra = withItems([...completeItems, { ...defaults[0], number: "07", title: "Custom seventh process" }]);
    expect(ensureSixAboutDeliveryProcesses(extra)).toBe(extra);
    expect((globalNode(extra).content as { items: DeliveryItem[] }).items).toHaveLength(7);
  });
});
