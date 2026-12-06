import type { CSSProperties, ReactNode } from "react";
import type { PageNode } from "@/lib/page-builder/schema";

export function nodeStyle(node: PageNode): CSSProperties {
  const style = node.style;
  return {
    backgroundColor: style?.backgroundColor,
    color: style?.textColor,
    paddingTop: style?.paddingY,
    paddingBottom: style?.paddingY,
    minHeight: style?.minHeight,
  };
}

export function CategorySection({ node, anchorId, children, className = "", heroVariant, overviewLayout, productLayout, comparisonLayout }: { node: PageNode; anchorId: string; children: ReactNode; className?: string; heroVariant?: string; overviewLayout?: string; productLayout?: string; comparisonLayout?: string }) {
  return <section id={anchorId} data-page-node={node.id} data-category-hero-variant={heroVariant} data-category-overview-layout={overviewLayout} data-category-product-layout={productLayout} data-category-comparison-layout={comparisonLayout} className={`categoryPageSection ${className}`} style={nodeStyle(node)}>{children}</section>;
}

export function SectionHeader({ eyebrow, title, description, light = false }: { eyebrow: string; title: string; description: string; light?: boolean }) {
  return <header><p data-page-text="eyebrow" className="categoryPageEyebrow">{eyebrow}</p><h2 data-page-text="title" className={`categoryPageHeading ${light ? "text-white" : ""}`}>{title}</h2>{description ? <p data-page-text="description" className={`categoryPageDescription ${light ? "!text-white/70" : ""}`}>{description}</p> : null}</header>;
}

export function emptyMediaClass(image: string) {
  return image ? "" : "after:absolute after:inset-0 after:grid after:place-items-center after:text-sm after:text-neutral-500 after:content-['Image_not_configured']";
}
