"use client";

import { ArrowRight, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";

import styles from "@/components/products/IntelligentMachineFinder.module.css";
import type { MachineFinderContent } from "@/lib/machine-finder/config";
import { trackMachineFinderEvent } from "@/lib/machine-finder/events";
import { normalizeMachineFinderText, searchMachineFinderItems } from "@/lib/machine-finder/search";
import type { MachineFinderItem } from "@/lib/machine-finder/types";

function needsUnoptimized(src: string) {
  return src.startsWith("/api/media/");
}

function withoutSelectionWording(value: string, fallback: string) {
  return /model|specification|requirement|型号|参数|规格/i.test(value) ? fallback : value;
}

export const IntelligentMachineFinder = forwardRef<HTMLElement, {
  activeCategoryKey: string;
  intent: "CATEGORY" | "SEARCH";
  items: MachineFinderItem[];
  content: MachineFinderContent;
}>(function IntelligentMachineFinder({ activeCategoryKey, intent, items, content }, ref) {
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const nameResults = useMemo(
    () => searchMachineFinderItems(items, { query, categoryKey: query.trim() ? "" : activeCategoryKey }),
    [activeCategoryKey, items, query],
  );

  useEffect(() => {
    setQuery("");
  }, [activeCategoryKey]);

  useEffect(() => {
    if (intent !== "SEARCH") return;
    requestAnimationFrame(() => searchInputRef.current?.focus());
  }, [intent]);

  function submitNameSearch() {
    const normalized = normalizeMachineFinderText(query);
    const exact = nameResults.find((item) => [item.name, ...item.aliases]
      .some((value) => normalizeMachineFinderText(value) === normalized));
    trackMachineFinderEvent({
      type: "NAME_SEARCH",
      categoryKey: exact?.categoryKey ?? activeCategoryKey,
      productId: exact?.id,
      query,
      result: { resultCount: nameResults.length, exact: Boolean(exact) },
    });
  }

  const description = withoutSelectionWording(
    content.description,
    "Search by machine name or choose a category to explore the available equipment.",
  );
  const placeholder = withoutSelectionWording(content.searchPlaceholder, "Enter a machine name...");

  return (
    <section ref={ref} className={styles.finder} id="intelligent-machine-finder" data-machine-finder>
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}><span aria-hidden="true" />{content.eyebrow}</p>
          <h2>{content.title} <em>{content.accent}</em></h2>
          <p>{description}</p>
        </header>

        <form className={styles.searchRow} onSubmit={(event) => { event.preventDefault(); submitNameSearch(); }}>
          <label className={styles.searchBox}>
            <Search aria-hidden="true" size={27} />
            <span className="sr-only">Search machines by name</span>
            <input
              ref={searchInputRef}
              value={query}
              placeholder={placeholder}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={20} /></button> : null}
          </label>
          <button className={styles.searchAction} type="submit">{content.searchButtonLabel}<ArrowRight size={21} /></button>
        </form>

        <div className={styles.resultsLayout}>
          <div className={styles.resultHeading}>
            <div>
              <span>{query ? "Search Results" : "Explore Category"}</span>
              <h3>{nameResults.length} {nameResults.length === 1 ? "Machine" : "Machines"}</h3>
            </div>
            <p>{query ? `Results for “${query}”` : "All available machines in the selected category"}</p>
          </div>

          <div className={styles.resultsPanel} data-testid="machine-name-search-results" aria-live="polite">
            {nameResults.length ? (
              <div className={styles.productGrid}>
                {nameResults.map((item) => <ProductResultCard key={item.id} item={item} />)}
              </div>
            ) : (
              <div className={styles.empty}>
                <Search size={30} />
                <h3>No matching machines</h3>
                <p>Try a machine name or choose another category.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});

function ProductResultCard({ item }: { item: MachineFinderItem }) {
  return (
    <article className={styles.productCard}>
      <Link
        className={styles.cardLink}
        href={`/products/${item.slug}`}
        data-testid={`product-result-card-${item.id}`}
      >
        <span className={styles.productImage}>
          <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1200px) 28vw, (min-width: 680px) 45vw, 92vw" unoptimized={needsUnoptimized(item.image)} />
        </span>
        <span className={styles.productBody}>
          <span>
            <b>{item.name}</b>
            <small>{item.summary}</small>
          </span>
          <span className={styles.productAction} aria-hidden="true"><ArrowRight size={19} /></span>
        </span>
      </Link>
    </article>
  );
}
