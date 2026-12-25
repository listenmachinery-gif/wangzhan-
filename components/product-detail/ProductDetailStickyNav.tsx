"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { PRODUCT_DETAIL_ANCHORS, type ProductDetailAnchor } from "@/lib/product-detail/schema";

const labels: Record<ProductDetailAnchor, string> = {
  overview: "Overview",
  "core-advantages": "Core Advantages",
  "product-details": "Product Details",
  "material-versatility": "Material Versatility",
  "technical-specifications": "Technical Specifications",
  "optional-configurations": "Optional Configurations",
  "industry-applications": "Industry Applications",
  faq: "FAQ",
  "related-products": "Related Machines",
  "request-a-quote": "Request a Quote",
};

export function ProductDetailStickyNav({ anchors = PRODUCT_DETAIL_ANCHORS, preserveHash = false, foldedParts = false }: { anchors?: readonly ProductDetailAnchor[]; preserveHash?: boolean; foldedParts?: boolean }) {
  const [active, setActive] = useState<ProductDetailAnchor>(anchors[0] ?? "overview");

  useEffect(() => {
    const sections = anchors.map((anchor) => document.getElementById(anchor)).filter((item): item is HTMLElement => Boolean(item));
    if (!sections.length || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
      if (visible && anchors.includes(visible.target.id as ProductDetailAnchor)) {
        setActive(visible.target.id as ProductDetailAnchor);
        if (!preserveHash && window.location.hash && window.location.hash !== `#${visible.target.id}`) {
          window.history.replaceState(null, "", `#${visible.target.id}`);
        }
      }
    }, { rootMargin: "-145px 0px -62% 0px", threshold: [0, 0.1, 0.35] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [anchors, preserveHash]);

  return (
    <div className="sticky top-16 z-40 border-y border-neutral-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-5 px-5 sm:px-8">
        <nav aria-label="Product sections" className="flex min-w-0 flex-1 gap-6 overflow-x-auto py-4 [scrollbar-width:none]">
          {anchors.map((anchor) => (
            <Link
              key={anchor}
              href={`#${anchor}`}
              aria-current={active === anchor ? "location" : undefined}
              className={`shrink-0 border-b-2 py-1 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80C900] ${active === anchor ? "border-[#80C900] text-[#20242A]" : "border-transparent text-neutral-600 hover:text-[#5F9500]"}`}
            >
              {foldedParts && anchor === "material-versatility" ? "Folded Parts" : labels[anchor]}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

