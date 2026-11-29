"use client";

import {
  Anvil, Armchair, ArrowRight, Badge, BadgeCheck, BadgeDollarSign, Blend, Bot, Box, CarFront,
  ChartNoAxesCombined, Check, CircuitBoard, CircleDotDashed, Cog, Combine, CookingPot, Crosshair,
  Cylinder, Factory, FoldVertical, GalleryHorizontal, GalleryHorizontalEnd, Grid3X3, HardHat,
  Layers, Layers3, Leaf, Minus, PanelTop, PanelsTopLeft, Puzzle, Recycle, RefreshCw, Ruler,
  Scan, ScanLine, Search, SlidersHorizontal, Spline, Square, Warehouse, Waves, Wind, Workflow, X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";

import styles from "@/components/products/SmartMachineFinder.module.css";
import { trackMachineFinderEvent } from "@/lib/machine-finder/events";
import { normalizeMachineFinderText } from "@/lib/machine-finder/search";
import type { SmartFinderDocument, SmartFinderOption, SmartFinderSelection } from "@/lib/machine-finder/smart-config";
import { matchSmartFinderItems } from "@/lib/machine-finder/smart-matching";
import type { MachineFinderItem } from "@/lib/machine-finder/types";

const iconMap: Record<string, LucideIcon> = {
  Anvil, Armchair, Badge, BadgeCheck, BadgeDollarSign, Blend, Bot, Box, CarFront, ChartNoAxesCombined,
  CircuitBoard, CircleDotDashed, Cog, Combine, CookingPot, Crosshair, Cylinder, Factory, FoldVertical,
  GalleryHorizontal, GalleryHorizontalEnd, Grid3X3, HardHat, Layers, Layers3, Leaf, Minus, PanelTop,
  PanelsTopLeft, Puzzle, Recycle, RefreshCw, Ruler, Scan, ScanLine, SlidersHorizontal, Spline, Square,
  Warehouse, Waves, Wind, Workflow,
};

const optionByCategory: Record<string, string> = {
  shearing: "shearing-machines",
  bending: "press-brakes",
  "laser-cutting": "laser-cutting-machines",
  rolling: "plate-rolling-machines",
  pressing: "hydraulic-presses",
  "rectangular-duct": "rectangular-duct-machines",
  "round-duct": "round-duct-machines",
  shredding: "shredding-machines",
};

const fallbackMachineImages: Record<string, string> = {
  shearing: "/products/explorer/shearing-machines.webp",
  bending: "/products/explorer/press-brakes.webp",
  "laser-cutting": "/products/explorer/laser-cutting-machines.webp",
  rolling: "/products/explorer/plate-rolling-machines.webp",
  pressing: "/products/explorer/hydraulic-presses.webp",
  "rectangular-duct": "/products/explorer/rectangular-duct-machines.webp",
  "round-duct": "/products/explorer/round-duct-machines.webp",
  shredding: "/products/explorer/shredding-machines.webp",
};

type Suggestion = { kind: "option"; id: string; label: string; dimensionKey: string; meta: string } | { kind: "product"; id: string; label: string; slug: string; meta: string };

function Icon({ name, size = 32 }: { name: string; size?: number }) {
  const Component = iconMap[name] ?? Square;
  return <Component aria-hidden="true" size={size} strokeWidth={1.65} />;
}

function needsUnoptimized(src: string) {
  return src.startsWith("/api/media/");
}

export const SmartMachineFinder = forwardRef<HTMLElement, {
  items: MachineFinderItem[];
  document: SmartFinderDocument;
  activeCategoryKey: string;
  intent: "CATEGORY" | "SEARCH";
}>(function SmartMachineFinder({ items, document, activeCategoryKey, intent }, ref) {
  const dimensions = useMemo(() => document.dimensions.filter((dimension) => dimension.enabled).sort((a, b) => a.position - b.position), [document.dimensions]);
  const [activeDimensionKey, setActiveDimensionKey] = useState(dimensions[0]?.key ?? "machine-type");
  const [selections, setSelections] = useState<SmartFinderSelection>({});
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const activeDimension = dimensions.find((dimension) => dimension.key === activeDimensionKey) ?? dimensions[0];

  useEffect(() => {
    const machineTypeOption = optionByCategory[activeCategoryKey];
    if (!machineTypeOption) return;
    setSelections((current) => ({ ...current, "machine-type": [machineTypeOption] }));
    setActiveDimensionKey("machine-type");
    setSubmittedQuery("");
  }, [activeCategoryKey]);

  useEffect(() => {
    if (intent === "SEARCH") requestAnimationFrame(() => searchRef.current?.focus());
  }, [intent]);

  const allOptions = useMemo(() => dimensions.flatMap((dimension) => dimension.options.filter((option) => option.enabled).map((option) => ({ dimension, option }))), [dimensions]);
  const suggestions = useMemo<Suggestion[]>(() => {
    const normalized = normalizeMachineFinderText(query);
    if (!normalized) return [];
    const optionSuggestions: Suggestion[] = allOptions.flatMap(({ dimension, option }) => {
      const terms = [option.label, ...option.aliases].map(normalizeMachineFinderText);
      return terms.some((term) => term.includes(normalized) || normalized.includes(term))
        ? [{ kind: "option", id: option.id, label: option.label, dimensionKey: dimension.key, meta: dimension.label }]
        : [];
    });
    const productSuggestions: Suggestion[] = items.flatMap((item) => {
      const terms = [item.name, item.categoryName, ...item.aliases].map(normalizeMachineFinderText);
      return terms.some((term) => term.includes(normalized) || normalized.includes(term))
        ? [{ kind: "product", id: item.id, label: item.name, slug: item.slug, meta: item.categoryName }]
        : [];
    });
    return [...productSuggestions, ...optionSuggestions].slice(0, 8);
  }, [allOptions, items, query]);

  const matches = useMemo(() => {
    const base = matchSmartFinderItems(items, document, selections);
    const normalized = normalizeMachineFinderText(submittedQuery);
    if (!normalized) return base;
    const directItems = items.filter((item) => [item.name, item.categoryName, ...item.aliases]
      .some((value) => normalizeMachineFinderText(value).includes(normalized)));
    if (directItems.length) return matchSmartFinderItems(directItems, document, {});
    const optionMatch = allOptions.find(({ option }) => [option.label, ...option.aliases]
      .some((value) => normalizeMachineFinderText(value).includes(normalized)));
    return optionMatch ? matchSmartFinderItems(items, document, { ...selections, [optionMatch.dimension.key]: [optionMatch.option.id] }) : [];
  }, [allOptions, document, items, selections, submittedQuery]);

  const selectedEntries = dimensions.flatMap((dimension) => (selections[dimension.key] ?? []).flatMap((optionId) => {
    const option = dimension.options.find((candidate) => candidate.id === optionId);
    return option ? [{ dimension, option }] : [];
  }));

  function chooseOption(dimensionKey: string, option: SmartFinderOption) {
    const dimension = dimensions.find((candidate) => candidate.key === dimensionKey);
    if (!dimension) return;
    setSelections((current) => {
      const existing = current[dimensionKey] ?? [];
      const next = dimension.selectionMode === "MULTIPLE"
        ? existing.includes(option.id) ? existing.filter((id) => id !== option.id) : [...existing, option.id]
        : existing.includes(option.id) ? [] : [option.id];
      return { ...current, [dimensionKey]: next };
    });
    setSubmittedQuery("");
    setShowAll(false);
    trackMachineFinderEvent({ type: "OPTION_SELECT", categoryKey: dimensionKey, query: option.label, input: { optionId: option.id } });
  }

  function selectSuggestion(suggestion: Suggestion) {
    if (suggestion.kind === "product") {
      setSubmittedQuery(suggestion.label);
      setQuery(suggestion.label);
    } else {
      const dimension = dimensions.find((candidate) => candidate.key === suggestion.dimensionKey);
      const option = dimension?.options.find((candidate) => candidate.id === suggestion.id);
      if (dimension && option) {
        setActiveDimensionKey(dimension.key);
        chooseOption(dimension.key, option);
        setQuery(option.label);
        setSubmittedQuery(option.label);
      }
    }
  }

  function submitSearch() {
    setSubmittedQuery(query.trim());
    setShowAll(false);
    trackMachineFinderEvent({ type: "SEARCH", query, result: { resultCount: suggestions.length } });
  }

  function clearAll() {
    setSelections({});
    setQuery("");
    setSubmittedQuery("");
    setShowAll(false);
  }

  if (!document.enabled || !activeDimension) return null;
  const visibleMatches = showAll ? matches : matches.slice(0, 6);

  return (
    <section ref={ref} id="smart-machine-finder" className={styles.finder} data-smart-machine-finder>
      <div className={styles.top}>
        <div className={styles.topInner}>
          <header className={styles.heading}>
            <p><strong>ZYRON</strong><span aria-hidden="true" />{document.content.eyebrow}</p>
            <h2>{document.content.title}</h2>
            <div>{document.content.subtitle}</div>
          </header>
          <form className={styles.searchForm} onSubmit={(event) => { event.preventDefault(); submitSearch(); }}>
            <Search aria-hidden="true" size={23} />
            <label className="sr-only" htmlFor="smart-finder-search">Search machines and applications</label>
            <input id="smart-finder-search" ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={document.content.searchPlaceholder} autoComplete="off" />
            {query ? <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); setSubmittedQuery(""); }}><X size={19} /></button> : null}
            <button type="submit" className={styles.searchSubmit} aria-label="Submit search"><ArrowRight size={20} /></button>
            {query && suggestions.length ? <div className={styles.suggestions} role="listbox">
              {suggestions.map((suggestion) => <button key={`${suggestion.kind}-${suggestion.id}`} type="button" onClick={() => selectSuggestion(suggestion)}>
                <Search size={15} /><span><b>{suggestion.label}</b><small>{suggestion.meta}</small></span>
              </button>)}
            </div> : null}
          </form>
        </div>
      </div>

      <div className={styles.selector}>
        <nav className={styles.dimensionNav} aria-label="Machine selection dimensions">
          {dimensions.map((dimension) => <button key={dimension.id} type="button" className={dimension.key === activeDimension.key ? styles.activeNav : ""} onClick={() => { setActiveDimensionKey(dimension.key); trackMachineFinderEvent({ type: "DIMENSION_SELECT", categoryKey: dimension.key }); }}>
            <span>{dimension.number}</span><Icon name={dimension.icon} size={30} /><b>{dimension.label}</b><ArrowRight size={17} />
          </button>)}
        </nav>

        <div className={styles.optionsPanel}>
          <header className={styles.optionsHeading}>
            <span aria-hidden="true" />
            <div><h3>{activeDimension.title}</h3><p>{activeDimension.description}</p></div>
          </header>
          <div className={`${styles.optionGrid} ${activeDimension.options.length <= 4 ? styles.optionGridWide : ""}`}>
            {activeDimension.options.filter((option) => option.enabled).sort((a, b) => a.position - b.position).map((option) => {
              const selected = (selections[activeDimension.key] ?? []).includes(option.id);
              return <button key={option.id} type="button" aria-pressed={selected} className={selected ? styles.selectedOption : ""} onClick={() => chooseOption(activeDimension.key, option)}>
                {selected ? <span className={styles.check}><Check size={18} strokeWidth={3} /></span> : null}
                <Icon name={option.icon} size={activeDimension.options.length <= 4 ? 68 : 52} />
                <b>{option.label}</b>
              </button>;
            })}
          </div>
          <div className={styles.selectionBar}>
            <div><b>{document.content.selectedLabel}</b>{selectedEntries.length ? selectedEntries.map(({ dimension, option }) => <button key={`${dimension.key}-${option.id}`} type="button" onClick={() => chooseOption(dimension.key, option)}>{option.label}<X size={14} /></button>) : <span>None</span>}</div>
            <button type="button" className={styles.clear} onClick={clearAll}>{document.content.clearLabel}</button>
            <button type="button" className={styles.viewMatches} onClick={() => { resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); trackMachineFinderEvent({ type: "MATCH_RESULTS", result: { resultCount: matches.length } }); }}>{document.content.viewMatchesLabel}<ArrowRight size={18} /></button>
          </div>
        </div>
      </div>

      <div ref={resultsRef} className={styles.results} id="matching-machines" aria-live="polite">
        <header><span aria-hidden="true" /><div><h3>{document.content.matchingTitle}</h3><p>{document.content.matchingSubtitle}</p></div></header>
        {visibleMatches.length ? <>
          <div className={styles.resultGrid}>
            {visibleMatches.map((result) => <article key={result.item.id} className={styles.resultCard}>
              <Link data-testid={`smart-result-card-${result.item.id}`} href={`/products/${result.item.slug}`} onClick={() => trackMachineFinderEvent({ type: "PRODUCT_CLICK", categoryKey: result.item.categoryKey, productId: result.item.id })}>
                <ResultImage item={result.item} />
                <span className={styles.cardCopy}><small>{result.item.categoryName}</small><b>{result.item.name}</b><p>{result.item.summary}</p><em className={styles[result.status.toLowerCase()]}>{result.status === "VERIFIED" ? "Verified match" : result.status === "CONDITIONAL" ? "Conditional match" : "Engineering review"}</em><span>{result.reason}</span><strong>{document.content.exploreLabel}<ArrowRight size={17} /></strong></span>
              </Link>
            </article>)}
          </div>
          {!showAll && matches.length > 6 ? <button className={styles.showMore} type="button" onClick={() => setShowAll(true)}>{document.content.showMoreLabel}<ArrowRight size={18} /></button> : null}
        </> : <div className={styles.empty}><Search size={32} /><h4>{document.content.noResultsTitle}</h4><p>{document.content.noResultsDescription}</p></div>}
      </div>
    </section>
  );
});

function ResultImage({ item }: { item: MachineFinderItem }) {
  const fallback = fallbackMachineImages[item.categoryKey] ?? "/products/explorer/press-brakes.webp";
  const [source, setSource] = useState(item.image || fallback);
  return <span className={styles.realImage}><Image src={source} alt={item.imageAlt} fill sizes="(min-width: 1200px) 22vw, (min-width: 700px) 45vw, 90vw" unoptimized={needsUnoptimized(source)} onError={() => setSource(fallback)} /></span>;
}
