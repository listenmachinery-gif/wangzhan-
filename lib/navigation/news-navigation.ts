import type { NavigationNode, NavigationSnapshot } from "@/lib/navigation/schema";

export const NEWS_NAVIGATION_NODE: NavigationNode = {
  id: "news",
  kind: "GROUP",
  label: "NEWS",
  href: "/news",
  visible: true,
  children: [
    { id: "news-product-shipment", kind: "LINK", label: "Product Shipment", href: "/news/product-shipment", visible: true },
    { id: "news-machine-expertise", kind: "LINK", label: "Machine Expertise", href: "/news/machine-expertise", visible: true },
  ],
};

export function hydrateNewsNavigation(snapshot: NavigationSnapshot): NavigationSnapshot {
  if (snapshot.primary.some((item) => item.id === NEWS_NAVIGATION_NODE.id)) return snapshot;
  const primary = [...snapshot.primary];
  const contactIndex = primary.findIndex((item) => item.id === "contact");
  primary.splice(contactIndex >= 0 ? contactIndex : primary.length, 0, structuredClone(NEWS_NAVIGATION_NODE));
  return { ...snapshot, primary };
}
